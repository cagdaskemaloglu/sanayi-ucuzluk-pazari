import {
  UNIT_LABELS,
  getEffectiveUnitPrice,
  piecesInUnit,
  splitVat,
} from "@/lib/pricing";
import { availablePieces, hasColors } from "@/lib/stock";
import type { ProductCheckoutData } from "@/lib/sanity/types";

// Ödeme tutarı ASLA tarayıcıdan alınmaz: tarayıcı sadece (ürün, birim, adet)
// gönderir, fiyat/KDV/kademe indirimi burada, Sanity'deki güncel veriyle
// sunucuda hesaplanır. Böylece istek değiştirilerek daha ucuza ödeme
// başlatılamaz.

export interface CheckoutItemInput {
  productId: string;
  unitType: string;
  quantity: number;
  /** Renk seçenekli ürünlerde seçilen rengin anahtarı (zorunlu). */
  colorKey?: string;
}

export interface CheckoutLine {
  productId: string;
  productName: string;
  colorKey?: string;
  colorName?: string;
  unitLabel: string;
  quantity: number;
  /** Stoktan düşülecek adet (birim × birimdeki adet). */
  pieces: number;
  /** KDV dahil birim fiyat (kayıt/gösterim için). */
  unitPriceIncludingVat: number;
  lineTotalExcludingVat: number;
  vatAmount: number;
  lineTotalIncludingVat: number;
}

export interface CheckoutTotals {
  totalExcludingVat: number;
  totalVat: number;
  totalIncludingVat: number;
}

export type ComputeCheckoutResult =
  | { ok: true; lines: CheckoutLine[]; totals: CheckoutTotals }
  | { ok: false; error: string };

const MAX_QUANTITY = 100_000;
const STALE_CART_ERROR =
  "Sepetinizdeki bir ürün artık satışta değil veya fiyatı değişti. Lütfen sepetinizi güncelleyip tekrar deneyin.";

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function computeCheckoutLines(
  items: CheckoutItemInput[],
  products: ProductCheckoutData[]
): ComputeCheckoutResult {
  const productById = new Map(products.map((product) => [product._id, product]));
  const lines: CheckoutLine[] = [];
  const piecesByStock = new Map<string, number>();

  for (const item of items) {
    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > MAX_QUANTITY
    ) {
      return { ok: false, error: "Geçersiz ürün miktarı." };
    }

    const product = productById.get(item.productId);
    const option = product?.pricingOptions?.find(
      (candidate) => candidate.unitType === item.unitType
    );

    if (!product || !option) {
      return { ok: false, error: STALE_CART_ERROR };
    }

    if (product.stockStatus === "out_of_stock") {
      return { ok: false, error: `"${product.name}" şu anda stokta yok.` };
    }

    // Renk seçenekli üründe renk seçimi zorunlu ve geçerli olmalı.
    let color: { _key: string; name: string } | undefined;
    if (hasColors(product)) {
      color = product.colorOptions?.find((option) => option._key === item.colorKey);
      if (!color) {
        return {
          ok: false,
          error: `"${product.name}" için renk seçimi gerekli. Lütfen ürünü renk seçerek tekrar sepete ekleyin.`,
        };
      }
    }

    // Stok: aynı ürünün (ve rengin) farklı birimleri tek stoktan düşer.
    const pieces = item.quantity * piecesInUnit(option);
    const stockKey = `${product._id}:${color?._key ?? ""}`;
    const requestedPieces = (piecesByStock.get(stockKey) ?? 0) + pieces;
    piecesByStock.set(stockKey, requestedPieces);
    const available = availablePieces(product, color?._key);
    if (available !== null && requestedPieces > available) {
      const label = color ? `${product.name} (${color.name})` : product.name;
      return {
        ok: false,
        error:
          available > 0
            ? `"${label}" için stokta ${available} adet kaldı. Lütfen sepetinizdeki miktarı azaltın.`
            : `"${label}" şu anda stokta yok.`,
      };
    }

    const unitPrice = getEffectiveUnitPrice(
      option.price,
      item.quantity,
      option.bulkTiers
    );
    // Fiyatlar KDV DAHİL: müşterinin ödediği tutar girilen fiyattır; KDV
    // satır toplamından ayrıştırılır.
    const {
      gross: lineTotalIncludingVat,
      net: lineTotalExcludingVat,
      vat: vatAmount,
    } = splitVat(unitPrice * item.quantity, product.vatRate);

    lines.push({
      productId: product._id,
      productName: product.name,
      ...(color ? { colorKey: color._key, colorName: color.name } : {}),
      pieces,
      unitLabel: UNIT_LABELS[item.unitType] ?? item.unitType,
      quantity: item.quantity,
      unitPriceIncludingVat: round2(lineTotalIncludingVat / item.quantity),
      lineTotalExcludingVat,
      vatAmount,
      lineTotalIncludingVat,
    });
  }

  const totals: CheckoutTotals = {
    totalExcludingVat: round2(
      lines.reduce((sum, line) => sum + line.lineTotalExcludingVat, 0)
    ),
    totalVat: round2(lines.reduce((sum, line) => sum + line.vatAmount, 0)),
    totalIncludingVat: round2(
      lines.reduce((sum, line) => sum + line.lineTotalIncludingVat, 0)
    ),
  };

  if (totals.totalIncludingVat <= 0) {
    return { ok: false, error: "Sepet tutarı geçersiz." };
  }

  return { ok: true, lines, totals };
}
