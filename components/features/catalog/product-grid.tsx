import { ProductCard } from "./product-card";
import type { ProductListItem } from "@/lib/sanity/types";

export function ProductGrid({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 py-16 text-center">
        <p className="text-gray-500">Bu kriterlere uygun ürün bulunamadı.</p>
      </div>
    );
  }

  return (
    // Solda kategori menüsü olduğu için geniş ekranda 3 sütun.
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
