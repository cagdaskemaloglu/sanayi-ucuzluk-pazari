import { ProductCard } from "./product-card";
import type { ProductListItem } from "@/lib/sanity/types";

export function FeaturedProducts({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mb-6 rounded-lg border border-amber-100 bg-amber-50/40">
      <div className="p-4">
        <h2 className="text-lg font-bold text-brand-navy">
          Öne Çıkan Ürünler
        </h2>
        <div className="scrollbar-hide mt-4 flex gap-4 overflow-x-auto pb-1">
          {products.map((product) => (
            <div key={product._id} className="w-56 shrink-0 sm:w-60">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
