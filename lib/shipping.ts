// Kargo ücreti hesabı — hem sunucu (PayTR tahsilatı) hem tarayıcı (sepet ve
// ödeme sayfasındaki gösterim) bu fonksiyonları kullanır ki gösterilen ve
// tahsil edilen tutar asla birbirinden farklı olmasın.
//
// Değerler Sanity → Site Ayarları'ndan gelir ve KDV DAHİL girilir:
//  - shippingFee boşsa: online ödemede kargo ücreti alınmaz (0).
//  - shippingFee 0 ise: her zaman ücretsiz.
//  - freeShippingThreshold doluysa: sepetteki KAMPANYALI ürünlerin (KDV
//    dahil) toplamı bu tutara eşit veya üzerindeyse kargo ücretsiz.
//  - freeShippingCategoryIds: kampanyalı kategoriler (alt kategorileri
//    dahil). Boşsa tüm ürünler kampanyalı sayılır. Sepet karışıksa yalnızca
//    kampanyalı ürünlerin toplamı limite sayılır; limit aşılırsa tüm sipariş
//    (tek kargo) ücretsiz gönderilir.

export interface ShippingSettings {
  shippingFee?: number | null;
  freeShippingThreshold?: number | null;
  freeShippingCategoryIds?: string[] | null;
  /** Mesajlarda gösterilecek kategori adları ("Hırdavat ürünlerinden …"). */
  freeShippingCategoryTitles?: string[] | null;
}

/** Ürün (kategori + üst kategori kimlikleri) ücretsiz kargo limitine sayılır mı? */
export function isFreeShippingEligible(
  categoryIds: (string | null | undefined)[] | null | undefined,
  settings: ShippingSettings | null | undefined
): boolean {
  const allowed = settings?.freeShippingCategoryIds?.filter(Boolean) ?? [];
  if (allowed.length === 0) return true;
  return (categoryIds ?? []).some((id) => Boolean(id) && allowed.includes(id as string));
}

/** Sepette ücretsiz kargo limitine sayılan (KDV dahil) tutar. */
export function freeShippingEligibleTotal(
  lines: { categoryIds?: (string | null | undefined)[] | null; totalIncludingVat: number }[],
  settings: ShippingSettings | null | undefined
): number {
  const total = lines
    .filter((line) => isFreeShippingEligible(line.categoryIds, settings))
    .reduce((sum, line) => sum + line.totalIncludingVat, 0);
  return Math.round(total * 100) / 100;
}

/**
 * Kargo ücreti. eligibleTotal: ücretsiz kargo limitine sayılan (kampanyalı
 * ürünlerin KDV dahil) toplamı — freeShippingEligibleTotal ile hesaplanır.
 */
export function calculateShippingFee(
  eligibleTotal: number,
  settings: ShippingSettings | null | undefined
): number {
  const fee = settings?.shippingFee;
  if (fee === undefined || fee === null || fee <= 0) return 0;

  const threshold = settings?.freeShippingThreshold;
  if (threshold !== undefined && threshold !== null && eligibleTotal >= threshold) {
    return 0;
  }

  return Math.round(fee * 100) / 100;
}

/** Ücretsiz kargoya kalan tutar (yoksa 0). */
export function remainingForFreeShipping(
  eligibleTotal: number,
  settings: ShippingSettings | null | undefined
): number {
  const fee = settings?.shippingFee;
  const threshold = settings?.freeShippingThreshold;
  if (!fee || fee <= 0 || !threshold || threshold <= 0) return 0;
  return Math.max(0, Math.round((threshold - eligibleTotal) * 100) / 100);
}

/** "Hırdavat ürünlerinden" / "Hırdavat, El Aletleri ürünlerinden" — kategori yoksa boş. */
export function freeShippingCategoryLabel(settings: ShippingSettings | null | undefined): string {
  const titles = settings?.freeShippingCategoryTitles?.filter(Boolean) ?? [];
  return titles.length ? `${titles.join(", ")} ürünlerinden ` : "";
}

/** Sadece tarayıcıya gönderilecek kargo alanlarını ayıklar. */
export function pickShippingSettings(settings: ShippingSettings | null | undefined): ShippingSettings {
  return {
    shippingFee: settings?.shippingFee ?? null,
    freeShippingThreshold: settings?.freeShippingThreshold ?? null,
    freeShippingCategoryIds: settings?.freeShippingCategoryIds ?? null,
    freeShippingCategoryTitles: settings?.freeShippingCategoryTitles ?? null,
  };
}
