import { getWriteClient } from "@/lib/sanity/write-client";

// Sipariş stok hareketleri — SADECE sunucuda. Ödeme onaylanınca (PayTR
// bildirimi) stok düşülür, sipariş "İptal / İade" yapılınca geri eklenir.
//
// - Stok ADET olarak tutulur; sipariş satırındaki "pieces" düşülür/eklenir.
// - Stok takibi olmayan (stockQuantity boş) ürün/renklere dokunulmaz.
// - Stok eksiye düşmez; yetersizse 0'a iner ve "stok uyarısı" döner.
// - Mağaza sahibi o sırada ürünü Studio'da düzenliyorsa (taslak), taslak
//   yayınlanınca eski stok geri yazılmasın diye taslağa da aynı değişiklik
//   uygulanır.
// - Eşzamanlı yazmalar ifRevisionId ile korunur; çakışmada yeniden denenir.

export interface StockMovementItem {
  _key?: string;
  productId?: string;
  productName?: string;
  colorKey?: string;
  colorName?: string;
  pieces?: number;
  /** Ödemede gerçekte düşülen adet (stok yetersizse pieces'ten az olabilir). */
  stockDeducted?: number;
}

interface StockDoc {
  _id: string;
  _rev: string;
  stockQuantity?: number | null;
  colorOptions?: { _key: string; stockQuantity?: number | null }[] | null;
}

function tracked(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isConflict(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    (error as { statusCode?: number }).statusCode === 409
  );
}

interface DocResult {
  shortages: string[];
  /** Satır başına gerçekte düşülen/eklenen adet (takipsizse yok). */
  moved: Map<StockMovementItem, number>;
}

/**
 * Bir belgeye (yayındaki ürün veya taslağı) stok değişikliğini uygular.
 * Düşerken: satırın "pieces" kadarı (stok yetmezse kalan kadarı) düşülür.
 * Eklerken: satırın "stockDeducted" (yoksa "pieces") kadarı eklenir.
 */
async function applyToDoc(
  docId: string,
  items: StockMovementItem[],
  direction: 1 | -1
): Promise<DocResult> {
  const empty: DocResult = { shortages: [], moved: new Map() };
  const client = getWriteClient();
  if (!client) return empty;

  for (let attempt = 0; attempt < 4; attempt++) {
    const doc = await client.fetch<StockDoc | null>(
      `*[_id == $id][0]{ _id, _rev, stockQuantity, colorOptions[]{ _key, stockQuantity } }`,
      { id: docId }
    );
    if (!doc) return empty;

    const set: Record<string, number> = {};
    const shortages: string[] = [];
    const moved = new Map<StockMovementItem, number>();
    let productStock = doc.stockQuantity;
    const colorStock = new Map((doc.colorOptions ?? []).map((color) => [color._key, color.stockQuantity]));

    for (const item of items) {
      const requested =
        direction > 0 && typeof item.stockDeducted === "number" ? item.stockDeducted : item.pieces;
      const pieces = Math.max(0, Math.floor(requested ?? 0));
      if (!pieces) continue;
      const label = item.colorName ? `${item.productName} (${item.colorName})` : item.productName ?? "";

      if (item.colorKey) {
        if (!colorStock.has(item.colorKey)) continue;
        const current = colorStock.get(item.colorKey);
        if (!tracked(current)) continue;
        if (direction < 0 && current < pieces) shortages.push(`${label}: ${pieces} adet satıldı, stokta ${current} vardı`);
        const next = Math.max(0, current + direction * pieces);
        moved.set(item, Math.abs(next - current));
        colorStock.set(item.colorKey, next);
        set[`colorOptions[_key=="${item.colorKey}"].stockQuantity`] = next;
      } else {
        if (!tracked(productStock)) continue;
        if (direction < 0 && productStock < pieces) shortages.push(`${label}: ${pieces} adet satıldı, stokta ${productStock} vardı`);
        const before = productStock;
        productStock = Math.max(0, productStock + direction * pieces);
        moved.set(item, Math.abs(productStock - before));
        set.stockQuantity = productStock;
      }
    }

    if (Object.keys(set).length === 0) return { shortages, moved };

    try {
      await client.patch(doc._id).ifRevisionId(doc._rev).set(set).commit();
      return { shortages, moved };
    } catch (error) {
      if (isConflict(error) && attempt < 3) continue;
      throw error;
    }
  }
  return empty;
}

export interface StockMoveResult {
  /** Stok yetersizliği uyarıları (yalnızca düşerken). */
  shortages: string[];
  /** Satır _key → yayındaki üründen gerçekte düşülen adet (iade için saklanır). */
  deductedByKey: Record<string, number>;
}

/**
 * Sipariş satırlarına göre stoğu düşer (direction -1) veya geri ekler (+1).
 * Uyarılar ve düşülen adetler yayındaki üründen alınır.
 */
export async function moveStockForOrder(
  items: StockMovementItem[],
  direction: 1 | -1
): Promise<StockMoveResult> {
  const byProduct = new Map<string, StockMovementItem[]>();
  for (const item of items) {
    if (!item.productId || !item.pieces) continue;
    const id = item.productId.replace(/^drafts\./, "");
    byProduct.set(id, [...(byProduct.get(id) ?? []), item]);
  }

  const shortages: string[] = [];
  const deductedByKey: Record<string, number> = {};
  for (const [productId, productItems] of byProduct) {
    const result = await applyToDoc(productId, productItems, direction);
    shortages.push(...result.shortages);
    for (const [item, amount] of result.moved) {
      if (item._key) deductedByKey[item._key] = amount;
    }
    // Açık taslak varsa ona da uygula (uyarıları yayındaki belgeden aldık).
    await applyToDoc(`drafts.${productId}`, productItems, direction).catch((error) =>
      console.error("Taslak ürün stoğu güncellenemedi:", productId, error)
    );
  }
  return { shortages, deductedByKey };
}
