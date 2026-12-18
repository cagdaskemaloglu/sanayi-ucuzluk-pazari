"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Category } from "@/lib/sanity/types";

interface CategoryTreeProps {
  categories: Category[];
  /** Aktif kategori slug'ı — anasayfadaysak (Tüm Ürünler) undefined. */
  activeCategory?: string;
  /** Mobil çekmecede bir linke tıklanınca çekmeceyi kapatmak için. */
  onNavigate?: () => void;
}

// Sol menüdeki kategori ağacı: ana kategoriler alt alta; alt kategorisi
// olanların yanında aç/kapa oku var. Aktif ana kategori kendiliğinden açık.
// Sıra Sanity'deki "Sıralama" numarasına göre (sorgu zaten sıralı getirir).
export function CategoryTree({ categories, activeCategory, onNavigate }: CategoryTreeProps) {
  const active = categories.find((category) => category.slug === activeCategory);
  const activeRootSlug = active?.parent?.slug ?? active?.slug;

  const roots = categories.filter((category) => !category.parent);
  const childrenOf = (slug: string) =>
    categories.filter((category) => category.parent?.slug === slug);

  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(activeRootSlug ? [activeRootSlug] : [])
  );

  // Başka bir kategoriye geçilince o kategorinin ana dalını aç.
  useEffect(() => {
    if (!activeRootSlug) return;
    setExpanded((prev) => (prev.has(activeRootSlug) ? prev : new Set(prev).add(activeRootSlug)));
  }, [activeRootSlug]);

  function toggle(slug: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  const linkBase = "flex-1 rounded-md px-2.5 py-2 text-sm transition-colors";

  return (
    <nav aria-label="Kategoriler">
      <ul className="space-y-0.5">
        <li>
          <Link
            href="/"
            onClick={onNavigate}
            className={cn(
              linkBase,
              "flex items-center gap-2 font-medium",
              !activeCategory
                ? "bg-brand-navy text-white"
                : "text-gray-700 hover:bg-gray-100 hover:text-brand-navy"
            )}
          >
            <LayoutGrid className="h-4 w-4" />
            Tüm Ürünler
          </Link>
        </li>

        {roots.map((root) => {
          const children = childrenOf(root.slug);
          const isOpen = expanded.has(root.slug);
          const isActive = activeCategory === root.slug;
          const isActiveBranch = activeRootSlug === root.slug;

          return (
            <li key={root._id}>
              <div className="flex items-center gap-0.5">
                <Link
                  href={`/kategori/${root.slug}`}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    linkBase,
                    isActive
                      ? "bg-brand-navy font-medium text-white"
                      : isActiveBranch
                        ? "font-medium text-brand-navy hover:bg-gray-100"
                        : "text-gray-700 hover:bg-gray-100 hover:text-brand-navy"
                  )}
                >
                  {root.title}
                </Link>
                {children.length > 0 && (
                  <button
                    type="button"
                    onClick={() => toggle(root.slug)}
                    aria-expanded={isOpen}
                    aria-label={`${root.title} alt kategorilerini ${isOpen ? "gizle" : "göster"}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-brand-navy"
                  >
                    <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
                  </button>
                )}
              </div>

              {children.length > 0 && isOpen && (
                <ul className="mb-1 ml-3 mt-0.5 space-y-0.5 border-l border-gray-200 pl-2">
                  {children.map((child) => {
                    const isChildActive = activeCategory === child.slug;
                    return (
                      <li key={child._id}>
                        <Link
                          href={`/kategori/${child.slug}`}
                          onClick={onNavigate}
                          aria-current={isChildActive ? "page" : undefined}
                          className={cn(
                            "block rounded-md px-2.5 py-1.5 text-sm transition-colors",
                            isChildActive
                              ? "bg-brand-navy/10 font-medium text-brand-navy"
                              : "text-gray-600 hover:bg-gray-100 hover:text-brand-navy"
                          )}
                        >
                          {child.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
