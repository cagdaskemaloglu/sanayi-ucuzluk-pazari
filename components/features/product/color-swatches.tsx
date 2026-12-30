"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { isColorAvailable } from "@/lib/stock";
import type { ColorOption } from "@/lib/sanity/types";

// Renk seçimi: renk kodu varsa yuvarlak kutucuk + renk adı. Stoğu biten
// renk seçilemez ("tükendi"). Renk seçenekli ürünlerde seçim zorunludur.
export function ColorSwatches({
  colors,
  selectedKey,
  onSelect,
  size = "sm",
}: {
  colors: ColorOption[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  size?: "sm" | "md";
}) {
  const selected = colors.find((color) => color._key === selectedKey);

  return (
    <div>
      <p className={cn("font-medium text-gray-700", size === "sm" ? "text-[11px]" : "text-sm")}>
        Renk:{" "}
        {selected ? (
          <span className="font-semibold text-brand-navy">{selected.name}</span>
        ) : (
          <span className="font-normal text-red-600">seçiniz</span>
        )}
      </p>
      <div className={cn("mt-1 flex flex-wrap", size === "sm" ? "gap-1" : "gap-1.5")} role="radiogroup" aria-label="Renk seç">
        {colors.map((color) => {
          const available = isColorAvailable(color);
          const isSelected = color._key === selectedKey;
          return (
            <button
              key={color._key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={!available}
              onClick={() => onSelect(color._key)}
              title={available ? color.name : `${color.name} (tükendi)`}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border transition-colors",
                size === "sm" ? "py-0.5 pl-0.5 pr-2 text-[11px]" : "py-1 pl-1 pr-3 text-sm",
                isSelected
                  ? "border-brand-navy bg-brand-navy/5 font-medium text-brand-navy"
                  : "border-gray-200 text-gray-700 hover:border-gray-400",
                !available && "cursor-not-allowed text-gray-400 line-through opacity-60"
              )}
            >
              <span
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-full border border-black/10",
                  size === "sm" ? "h-4 w-4" : "h-5 w-5"
                )}
                // Renk kodu yoksa (ör. Şeffaf) damalı desen.
                style={
                  color.hex
                    ? { backgroundColor: color.hex }
                    : { background: "repeating-conic-gradient(#d1d5db 0% 25%, #fff 0% 50%) 50% / 8px 8px" }
                }
              >
                {isSelected && <Check className={cn("text-white mix-blend-difference", size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3")} />}
              </span>
              {color.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
