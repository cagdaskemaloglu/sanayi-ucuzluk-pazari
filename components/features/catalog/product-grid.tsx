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
    // Telefonda 2 sütun (kompakt kart); daha geniş ekranlarda kart en az
    // 220px olacak şekilde sığdığı kadar sütun (geniş monitörde 5–6).
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] sm:gap-4">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
