"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Yatay kaydırılan ürün şeridi (Öne Çıkan Ürünler). Telefonda parmakla
// kayar; bilgisayarda sağ/sol ok butonları ve görünür bir kaydırma çubuğu
// vardır (fare tekerleği sayfayı dikey kaydırmaya devam eder).
export function ScrollRow({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  function scrollByPage(direction: 1 | -1) {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  }

  const arrowClass =
    "absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white/95 text-brand-navy shadow-md transition hover:bg-white disabled:pointer-events-none disabled:opacity-0 sm:flex";

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Önceki ürünler"
        onClick={() => scrollByPage(-1)}
        disabled={!canLeft}
        className={cn(arrowClass, "-left-3")}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <div
        ref={ref}
        className={cn(
          "flex snap-x gap-3 overflow-x-auto pb-3 [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin] sm:gap-4",
          className
        )}
      >
        {children}
      </div>
      <button
        type="button"
        aria-label="Sonraki ürünler"
        onClick={() => scrollByPage(1)}
        disabled={!canRight}
        className={cn(arrowClass, "-right-3")}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
