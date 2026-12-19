export const UNIT_LABELS: Record<string, string> = {
  adet: "Adet",
  kutu: "Kutu",
  koli: "Koli",
  palet: "Palet",
};

import type { PricingOption } from "@/lib/sanity/types";

// Satış birimlerinin sitede gösterim sırası: en küçükten büyüğe. İlk sıradaki
// birim (genelde Adet) ürün kartında ve ürün sayfasında varsayılan seçili
// gelir ve Google'a bildirilen temsili fiyat olur.
const UNIT_ORDER: Record<string, number> = { adet: 0, kutu: 1, koli: 2, palet: 3 };

export function sortPricingOptions<T extends Pick<PricingOption, "unitType">>(options: T[]): T[] {
  return [...options].sort(
    (a, b) => (UNIT_ORDER[a.unitType] ?? 99) - (UNIT_ORDER[b.unitType] ?? 99)
  );
}

export function formatPrice(price: number) {
  return `${price.toLocaleString("tr-TR")} ₺`;
}

export interface BulkTierLike {
  minQuantity: number;
  price: number;
}

/**
 * Miktara göre uygulanacak birim fiyatı döndürür. bulkTiers içinde
 * miktarın karşıladığı en yüksek eşikli (en avantajlı) kademe varsa
 * onu, yoksa temel fiyatı kullanır.
 */
export function getEffectiveUnitPrice(
  basePrice: number,
  quantity: number,
  bulkTiers?: BulkTierLike[]
): number {
  if (!bulkTiers?.length) return basePrice;

  const applicableTier = [...bulkTiers]
    .filter((tier) => quantity >= tier.minQuantity)
    .sort((a, b) => b.minQuantity - a.minQuantity)[0];

  return applicableTier ? applicableTier.price : basePrice;
}

// FİYAT KURALI: Sanity'de tüm fiyatlar (birim fiyatları, toplu alım
// kademeleri, tutar indirimleri) KDV DAHİL girilir ve sitede, sepette,
// ödemede aynen kullanılır — müşterinin gördüğü ve ödediği tutar girilen
// fiyattır. KDV oranı ürünün KATEGORİSİNDEN gelir (alt kategoride yoksa ana
// kategoriden, o da yoksa %20); KDV, KDV dahil tutardan geriye doğru
// ayrıştırılır (ör. 4.000 ₺, %20 → 3.333,33 + 666,67).
export const DEFAULT_VAT_RATE = 20;

/** KDV dahil tutarı KDV hariç tutar + KDV olarak ayrıştırır (2 haneye yuvarlı). */
export function splitVat(
  amountIncludingVat: number,
  vatRate?: number | null
): { net: number; vat: number; gross: number } {
  const rate = typeof vatRate === "number" && vatRate >= 0 ? vatRate : DEFAULT_VAT_RATE;
  const gross = round2(amountIncludingVat);
  const net = round2(gross / (1 + rate / 100));
  return { gross, net, vat: round2(gross - net) };
}

function round2(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Bir satış biriminde kaç adet olduğu (adet birimi ve boş alan için 1). */
export function piecesInUnit(option: Pick<PricingOption, "unitType" | "piecesPerUnit">): number {
  if (option.unitType === "adet") return 1;
  return option.piecesPerUnit && option.piecesPerUnit > 0 ? option.piecesPerUnit : 1;
}

/** Sitede uygulanan, aktif bir indirim kampanyası (Sanity "discount"). */
export interface ActiveDiscount {
  _id: string;
  title: string;
  scope: "all" | "categories" | "products";
  discountType: "percent" | "amount";
  value: number;
  categoryIds?: string[] | null;
  productIds?: string[] | null;
}

export interface AppliedDiscount {
  title: string;
  /** Rozet metni: "%10 İndirim" veya "5 ₺ İndirim". */
  label: string;
}

/** Adet başı (KDV dahil) fiyata indirimi uygular (0'ın altına inmez). */
export function applyDiscountToPiecePrice(piecePrice: number, discount: ActiveDiscount): number {
  const discounted =
    discount.discountType === "percent"
      ? piecePrice * (1 - discount.value / 100)
      : piecePrice - discount.value;
  return round2(Math.max(0, discounted));
}

type DiscountableProduct = {
  _id: string;
  vatRate?: number;
  pricingOptions?: PricingOption[] | null;
  category?: { _id?: string; parent?: { _id?: string } | null } | null;
};

function isDiscountApplicable(product: DiscountableProduct, discount: ActiveDiscount): boolean {
  if (!(discount.value > 0)) return false;
  if (discount.scope === "all") return true;
  if (discount.scope === "products") {
    return Boolean(discount.productIds?.includes(product._id));
  }
  if (discount.scope === "categories") {
    const ids = [product.category?._id, product.category?.parent?._id].filter(Boolean);
    return ids.some((id) => discount.categoryIds?.includes(id as string));
  }
  return false;
}

/**
 * Ürüne uyan indirimlerden müşteri için en avantajlı olanı seçer
 * (indirimler toplanmaz). Karşılaştırma ilk satış biriminin adet fiyatıyla.
 */
export function findBestDiscount(
  product: DiscountableProduct,
  discounts: ActiveDiscount[]
): ActiveDiscount | undefined {
  const basePrice = product.pricingOptions?.[0]?.price;
  if (basePrice === undefined) return undefined;
  let best: ActiveDiscount | undefined;
  let bestPrice = basePrice;
  for (const discount of discounts) {
    if (!isDiscountApplicable(product, discount)) continue;
    const price = applyDiscountToPiecePrice(basePrice, discount);
    // Fiyatı 0'a (veya altına) indiren indirim bu ürüne uygulanmaz —
    // yanlış girilmiş bir tutar ürünün bedavaya satılmasına yol açmasın.
    if (price <= 0) continue;
    if (price < bestPrice) {
      best = discount;
      bestPrice = price;
    }
  }
  return best;
}

/** Rozet metni: "%10 İndirim" / "100 ₺ İndirim" (tutar KDV dahil girilir). */
export function discountLabel(discount: ActiveDiscount): string {
  return discount.discountType === "percent"
    ? `%${discount.value.toLocaleString("tr-TR")} İndirim`
    : `${discount.value.toLocaleString("tr-TR")} ₺ İndirim`;
}

/**
 * Sanity'den okunan ürün fiyatlarını sitenin kullandığı biçime çevirir:
 *
 * 1) Kutu/koli/palet fiyatları (ve toplu alım kademe fiyatları) Sanity'de
 *    ADET BAŞI ve KDV DAHİL girilir — örn. "Koli (24 adet) — 41 ₺" = 1 koli 984 ₺.
 *    Sitenin geri kalanı (sepet, ödeme, WhatsApp, katalog, Google) birim
 *    fiyatıyla çalıştığı için burada birim (koli) fiyatına çevrilir.
 * 2) Birimler Adet → Kutu → Koli → Palet sırasına dizilir (ilk birim
 *    kartta ve ürün sayfasında varsayılan seçili gelir).
 * 3) Aktif indirim varsa adet fiyatına uygulanır; eski fiyat
 *    originalPrice / originalPiecePrice olarak saklanır (üstü çizili
 *    gösterim için), price artık indirimli fiyattır.
 */
export function normalizePricingOptions<T extends DiscountableProduct>(
  product: T,
  discounts: ActiveDiscount[] = []
): T & { appliedDiscount?: AppliedDiscount } {
  if (!product?.pricingOptions?.length) return product;
  const sortedOptions = sortPricingOptions(product.pricingOptions);
  const discount = findBestDiscount({ ...product, pricingOptions: sortedOptions }, discounts);
  const discountPiece = (piecePrice: number) =>
    discount ? applyDiscountToPiecePrice(piecePrice, discount) : piecePrice;

  return {
    ...product,
    ...(discount
      ? { appliedDiscount: { title: discount.title, label: discountLabel(discount) } }
      : {}),
    pricingOptions: sortedOptions.map((option) => {
      const pieces = piecesInUnit(option);
      const piecePrice = discountPiece(option.price);
      return {
        ...option,
        piecePrice,
        price: round2(piecePrice * pieces),
        ...(discount
          ? {
              originalPiecePrice: option.price,
              originalPrice: round2(option.price * pieces),
            }
          : {}),
        bulkTiers: option.bulkTiers?.map((tier) => ({
          ...tier,
          price: round2(discountPiece(tier.price) * pieces),
        })),
      };
    }),
  };
}
