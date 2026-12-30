import { piecesInUnit } from "@/lib/pricing";
import type { ColorOption, PricingOption } from "@/lib/sanity/types";

// Stok kuralları — hem sunucu (ödeme kontrolü, stok düşme) hem tarayıcı
// (kart, ürün sayfası, sepet) bu fonksiyonları kullanır.
//
//  - Stok her zaman ADET olarak tutulur: 24'lük bir koli satılınca 24 düşer.
//  - stockQuantity tanımsızsa (boş) o ürün/renk için stok takibi yapılmaz.
//  - Renk seçenekli ürünlerde stok her rengin kendi stockQuantity'sidir;
//    ürün düzeyindeki stockQuantity kullanılmaz.
//  - Stok Durumu "Stokta Yok" seçiliyse stok sayısından bağımsız tükenmiştir.

/** Bu adet ve altında "Son N ürün" uyarısı gösterilir. */
export const LOW_STOCK_THRESHOLD = 5;

type StockProduct = {
  stockStatus?: string;
  stockQuantity?: number | null;
  colorOptions?: Pick<ColorOption, "_key" | "stockQuantity">[] | null;
};

function tracked(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function hasColors(product: Pick<StockProduct, "colorOptions">): boolean {
  return Boolean(product.colorOptions && product.colorOptions.length > 0);
}

/**
 * Satılabilir adet. null = sınırsız (stok takibi yok). Renkli üründe renk
 * verilmezse null döner (renk seçilene kadar sınır bilinmez).
 */
export function availablePieces(product: StockProduct, colorKey?: string | null): number | null {
  if (product.stockStatus === "out_of_stock") return 0;
  if (hasColors(product)) {
    if (!colorKey) return null;
    const color = product.colorOptions?.find((option) => option._key === colorKey);
    if (!color) return 0;
    return tracked(color.stockQuantity) ? Math.max(0, color.stockQuantity) : null;
  }
  return tracked(product.stockQuantity) ? Math.max(0, product.stockQuantity) : null;
}

/** Ürün tamamen tükendi mi? (renkli üründe tüm renkler takipli ve 0 ise) */
export function isSoldOut(product: StockProduct): boolean {
  if (product.stockStatus === "out_of_stock") return true;
  if (hasColors(product)) {
    return (product.colorOptions ?? []).every(
      (color) => tracked(color.stockQuantity) && color.stockQuantity <= 0
    );
  }
  return tracked(product.stockQuantity) && product.stockQuantity <= 0;
}

export function isColorAvailable(color: Pick<ColorOption, "stockQuantity">): boolean {
  return !tracked(color.stockQuantity) || color.stockQuantity > 0;
}

/** Seçili birimden en fazla kaç tane alınabilir (null = sınırsız). */
export function maxUnits(
  pieces: number | null,
  option: Pick<PricingOption, "unitType" | "piecesPerUnit">
): number | null {
  if (pieces === null) return null;
  return Math.floor(pieces / piecesInUnit(option));
}

/** "Son 3 ürün" gibi az stok uyarısı; gerek yoksa null. */
export function lowStockLabel(pieces: number | null): string | null {
  if (pieces === null || pieces <= 0 || pieces > LOW_STOCK_THRESHOLD) return null;
  return `Son ${pieces} adet`;
}

/**
 * Stok sayısı biten ürünü "Stokta Yok" olarak işaretler (fetchers bunu
 * Sanity'den okunan her ürüne uygular; böylece kart, ürün sayfası, ödeme,
 * Google ve katalog aynı durumu görür).
 */
export function withDerivedStockStatus<T extends StockProduct>(product: T): T {
  return isSoldOut(product) && product.stockStatus !== "out_of_stock"
    ? { ...product, stockStatus: "out_of_stock" }
    : product;
}
