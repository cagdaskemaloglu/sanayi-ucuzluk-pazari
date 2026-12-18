"use client";

import { useState } from "react";
import { ChevronRight, ListTree } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { Category } from "@/lib/sanity/types";
import { CategoryTree } from "./category-tree";

// Telefonda/tablette sol menü yerine: "Kategoriler" butonu → soldan açılan panel.
export function MobileCategoryDrawer({
  categories,
  activeCategory,
}: {
  categories: Category[];
  activeCategory?: string;
}) {
  const [open, setOpen] = useState(false);
  const activeTitle = categories.find((category) => category.slug === activeCategory)?.title;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mb-4 flex w-full items-center justify-between gap-2 rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-brand-navy lg:hidden"
      >
        <span className="flex min-w-0 items-center gap-2">
          <ListTree className="h-4 w-4 shrink-0" />
          <span className="truncate">
            Kategoriler{activeTitle ? `: ${activeTitle}` : ""}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="flex h-dvh w-[85%] max-w-xs flex-col pb-0">
          <SheetHeader>
            <SheetTitle>Kategoriler</SheetTitle>
          </SheetHeader>
          <div className="-mx-6 mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6">
            <CategoryTree
              categories={categories}
              activeCategory={activeCategory}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
