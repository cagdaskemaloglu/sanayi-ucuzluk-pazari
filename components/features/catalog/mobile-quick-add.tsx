"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PriceTag } from "@/components/features/product/price-tag";
import { CardPurchasePanel } from "@/components/features/catalog/card-purchase-panel";
import { useCart } from "@/lib/cart/cart-context";
import { UNIT_LABELS } from "@/lib/pricing";
import type { PricingOption } from "@/lib/sanity/types";

interface MobileQuickAddProps {
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl: string | null;
  pricingOptions: PricingOption[];
  isOutOfStock: boolean;
  vatRate?: number;
  categoryIds?: string[];
}

// Telefondaki kompakt ürün kartının alt kısmı (2 sütunlu ızgara için):
// varsayılan birimin fiyatı + sepet butonu. Ürünün tek birimi varsa buton
// doğrudan 1 adet ekler; birden fazla birimi varsa (adet/koli…) alttan bir
// pencere açılır, birim ve miktar oradan seçilir.
export function MobileQuickAdd(props: MobileQuickAddProps) {
  const { productId, productSlug, productName, imageUrl, pricingOptions, isOutOfStock, vatRate, categoryIds } = props;
  const { addItem } = useCart();
  const [open, setOpen] = useState(false);
  const primary = pricingOptions?.[0];
  if (!primary) return null;

  const hasChoices = pricingOptions.length > 1;

  function handleClick() {
    if (isOutOfStock) return;
    if (hasChoices) {
      setOpen(true);
      return;
    }
    addItem({
      id: `${productId}-${primary.unitType}`,
      productId,
      productSlug,
      productName,
      imageUrl,
      unitType: primary.unitType,
      piecesPerUnit: primary.piecesPerUnit,
      price: primary.price,
      bulkTiers: primary.bulkTiers,
      vatRate,
      categoryIds,
      quantity: 1,
    });
  }

  return (
    <div className="mt-auto flex items-end justify-between gap-1">
      <div className="min-w-0 leading-tight">
        <PriceTag
          price={primary.price}
          originalPrice={primary.originalPrice}
          className="justify-start text-sm"
        />
        <p className="truncate text-[10px] text-gray-500">
          {UNIT_LABELS[primary.unitType] ?? primary.unitType}
          {hasChoices ? ` · ${pricingOptions.length} seçenek` : ""}
        </p>
      </div>
      <button
        type="button"
        onClick={handleClick}
        disabled={isOutOfStock}
        aria-label={isOutOfStock ? "Stokta yok" : `${productName} sepete ekle`}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-navy-dark text-white transition-colors hover:bg-brand-navy disabled:bg-gray-300"
      >
        <ShoppingCart className="h-4 w-4" />
      </button>

      {hasChoices && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-xl pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <SheetHeader>
              <SheetTitle className="pr-6 text-base">{productName}</SheetTitle>
            </SheetHeader>
            <div className="mt-4">
              <CardPurchasePanel {...props} onAdded={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
