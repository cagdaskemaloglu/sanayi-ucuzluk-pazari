import type { ReactNode } from "react";
import type { Category } from "@/lib/sanity/types";
import { CategoryTree } from "./category-tree";
import { MobileCategoryDrawer } from "./mobile-category-drawer";

// Klasik e-ticaret düzeni: geniş ekranda solda sabit duran kategori menüsü,
// sağda içerik. Telefonda/tablette menü "Kategoriler" butonuyla açılır.
export function CatalogShell({
  categories,
  activeCategory,
  children,
}: {
  categories: Category[];
  activeCategory?: string;
  children: ReactNode;
}) {
  return (
    // Geniş ekranı doldurur (1800px'e kadar); kategori menüsü dar ve solda.
    <div className="mx-auto max-w-[1800px] px-3 py-4 sm:px-4 sm:py-6 lg:grid lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-6 lg:px-6">
      <aside className="hidden lg:block">
        {/* top-20: yapışkan header'ın (h-16) hemen altı */}
        <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-lg border border-gray-200 bg-white p-2">
          <h2 className="mb-2 px-2.5 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Kategoriler
          </h2>
          <CategoryTree categories={categories} activeCategory={activeCategory} />
        </div>
      </aside>

      <div className="min-w-0">
        <MobileCategoryDrawer categories={categories} activeCategory={activeCategory} />
        {children}
      </div>
    </div>
  );
}
