import { NextResponse } from "next/server";
import { computeCheckoutLines, type CheckoutItemInput } from "@/lib/checkout/compute-lines";
import { getProductsByIds } from "@/lib/sanity/fetchers";
import { getWriteClient } from "@/lib/sanity/write-client";
import { getCurrentCustomerSession } from "@/lib/auth/options";
import { passesBotCheck, readJson, str } from "@/lib/auth/api-helpers";
import {
  WHATSAPP_REQUEST_NUMBER_PATTERN,
  generateWhatsappRequestNumber,
} from "@/lib/orders/status";

export const dynamic = "force-dynamic";

// Sepetten "WhatsApp'a Gönder" ile iletilen talepler Studio'da sipariş
// olarak görünsün diye kaydedilir (durum: "💬 WhatsApp Talebi"). Sepet bu
// isteği WhatsApp'ı açarken arka planda atar; kayıt başarısız olsa bile
// müşterinin WhatsApp mesajı gider. Fiyatlar tarayıcıdan değil, Sanity'deki
// güncel verilerden sunucuda hesaplanır.

function parseItems(raw: unknown): CheckoutItemInput[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 100) return null;
  const items: CheckoutItemInput[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") return null;
    const item = entry as Record<string, unknown>;
    if (typeof item.productId !== "string" || typeof item.unitType !== "string" || typeof item.quantity !== "number") {
      return null;
    }
    items.push({ productId: item.productId, unitType: item.unitType, quantity: item.quantity });
  }
  return items;
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  if (!(await passesBotCheck(body.turnstileToken))) {
    return NextResponse.json({ error: "bot check failed" }, { status: 400 });
  }

  const items = parseItems(body.items);
  if (!items) return NextResponse.json({ error: "invalid items" }, { status: 400 });

  const writeClient = getWriteClient();
  if (!writeClient) {
    console.warn("SANITY_API_TOKEN tanımlı değil; WhatsApp talebi kaydedilmedi.");
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const products = await getProductsByIds(Array.from(new Set(items.map((item) => item.productId))));
  const checkout = computeCheckoutLines(items, products);
  if (!checkout.ok) {
    console.warn("WhatsApp talebi kaydedilmedi (sepet geçersiz):", checkout.error);
    return NextResponse.json({ error: checkout.error }, { status: 400 });
  }

  // Sepetin ürettiği ve WhatsApp mesajına yazdığı numara kullanılır ki
  // mağaza sahibi mesajı paneldeki kayıtla eşleştirebilsin.
  const requested = str(body.requestNumber, 40);
  let orderNumber = WHATSAPP_REQUEST_NUMBER_PATTERN.test(requested) ? requested : generateWhatsappRequestNumber();
  const exists = await writeClient.fetch<number>(
    `count(*[_type == "order" && orderNumber == $orderNumber])`,
    { orderNumber }
  );
  if (exists > 0) {
    // Aynı talep iki kez gönderildiyse (çift tıklama) ikinci kaydı oluşturma.
    return NextResponse.json({ ok: true, orderNumber, duplicate: true });
  }

  const session = await getCurrentCustomerSession();
  const { lines, totals } = checkout;

  try {
    await writeClient.create({
      _type: "order",
      orderNumber,
      status: "whatsapp",
      channel: "whatsapp",
      ...(session ? { customer: { _type: "reference", _ref: session.id, _weak: true } } : {}),
      customerName: str(body.customerName, 60) || session?.name || "",
      customerSurname: "",
      customerEmail: session?.email ?? "",
      customerPhone: str(body.customerPhone, 20).replace(/[\s()-]/g, ""),
      customerCity: "",
      customerAddress: str(body.customerAddress, 400),
      customerNote: str(body.customerNote, 1000),
      items: lines.map((line, index) => ({
        _type: "orderItem",
        _key: `line-${index}`,
        productName: line.productName,
        unitLabel: line.unitLabel,
        quantity: line.quantity,
        unitPrice: line.unitPriceIncludingVat,
        lineTotal: line.lineTotalIncludingVat,
      })),
      totalExcludingVat: totals.totalExcludingVat,
      totalVat: totals.totalVat,
      totalIncludingVat: totals.totalIncludingVat,
    });
  } catch (error) {
    console.error("WhatsApp talebi kaydedilemedi:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true, orderNumber });
}
