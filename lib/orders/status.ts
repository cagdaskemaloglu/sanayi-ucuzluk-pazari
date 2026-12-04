// Sipariş durumları — Sanity şeması, Studio menüsü, e-postalar ve durum
// webhook'u bu tek listeyi kullanır.
//
// Akış:  pending (ödeme bekleniyor) → paid (yeni sipariş) → preparing
//        → shipped → delivered.  Her an cancelled'a geçebilir.
//        failed: PayTR ödemesi başarısız oldu (sistem yazar).
//        whatsapp: sepetten "WhatsApp'a Gönder" ile iletilen talep (sistem
//        yazar). Mağaza sahibi görüşmeye göre Hazırlanıyor / İptal'e geçirir.
//
// pending / paid / failed durumlarını ödeme sistemi (PayTR bildirimi)
// otomatik yazar; mağaza sahibi Studio'dan preparing → shipped →
// delivered / cancelled ilerletir ve her geçişte müşteriye e-posta gider.

export const ORDER_STATUSES = [
  { value: "whatsapp", title: "💬 WhatsApp Talebi" },
  { value: "pending", title: "⏳ Ödeme Bekleniyor" },
  { value: "paid", title: "🆕 Yeni Sipariş (Ödendi)" },
  { value: "preparing", title: "📦 Hazırlanıyor" },
  { value: "shipped", title: "🚚 Kargolandı" },
  { value: "delivered", title: "✅ Teslim Edildi" },
  { value: "cancelled", title: "↩️ İptal / İade" },
  { value: "failed", title: "❌ Ödeme Başarısız" },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["value"];

/** Mağaza sahibi bu durumlara geçirdiğinde müşteriye e-posta gider. */
export const CUSTOMER_NOTIFIED_STATUSES: readonly OrderStatus[] = [
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
];

export function orderStatusTitle(status?: string): string {
  return ORDER_STATUSES.find((item) => item.value === status)?.title ?? status ?? "?";
}

export const CARRIERS = [
  "Yurtiçi Kargo",
  "Aras Kargo",
  "MNG Kargo",
  "PTT Kargo",
  "Sürat Kargo",
  "UPS Kargo",
  "DHL",
  "HepsiJET",
  "Trendyol Express",
  "Kolay Gelsin",
  "Ambar / Nakliye",
  "Diğer",
] as const;

/** WhatsApp talep numarası: "WA" + zaman damgası + rastgele ek (sepette üretilir, mesaja yazılır). */
export const WHATSAPP_REQUEST_NUMBER_PATTERN = /^WA\d{13}[A-Z0-9]{4}$/;

export function generateWhatsappRequestNumber(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  const random = new Uint8Array(4);
  globalThis.crypto.getRandomValues(random);
  for (const byte of random) suffix += alphabet[byte % alphabet.length];
  return `WA${Date.now()}${suffix}`;
}
