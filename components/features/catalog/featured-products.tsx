import { ProductCard } from "./product-card";
import { ScrollRow } from "./scroll-row";
import type { ProductListItem } from "@/lib/sanity/types";

export function FeaturedProducts({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mb-6 rounded-lg border border-amber-100 bg-amber-50/40">
      <div className="p-3 sm:p-4">
        <h2 className="text-lg font-bold text-brand-navy">
          Öne Çıkan Ürünler
        </h2>
        <div className="mt-3">
          <ScrollRow>
            {products.map((product) => (
              <div key={product._id} className="w-40 shrink-0 snap-start sm:w-56">
                <ProductCard product={product} />
              </div>
            ))}
          </ScrollRow>
        </div>
      </div>
    </section>
  );
}
