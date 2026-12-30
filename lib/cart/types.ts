import type { BulkTierLike } from "@/lib/pricing";

export interface CartItem {
  id: string; // `${productId}-${unitType}` (+ `-${colorKey}`) formatında benzersiz anahtar
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl: string | null;
  unitType: string;
  piecesPerUnit?: number;
  price: number; // temel (kademesiz), KDV DAHİL birim fiyat
  bulkTiers?: BulkTierLike[];
  vatRate?: number; // % — yoksa DEFAULT_VAT_RATE (20) kabul edilir
  /** Ürünün kategorisi ve üst kategorisi (kategori bazlı ücretsiz kargo için). */
  categoryIds?: string[];
  /** Renk seçenekli üründe seçilen renk. */
  colorKey?: string;
  colorName?: string;
  /** Sepete eklendiği andaki stoğa göre bu birimden en fazla kaç tane alınabilir. */
  maxQuantity?: number | null;
  quantity: number;
}
