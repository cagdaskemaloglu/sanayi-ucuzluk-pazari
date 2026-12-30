"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PriceTag } from "@/components/features/product/price-tag";
import { CardPurchasePanel } from "@/components/features/catalog/card-purchase-panel";
import { useCart } from "@/lib/cart/cart-context";
import { UNIT_LABELS } from "@/lib/pricing";
import {
  usePurchaseSelection,
  type PurchaseSelectionInput,
} from "@/lib/store/use-purchase-selection";

// Telefondaki kompakt ürün kartının alt kısmı (2 sütunlu ızgara için):
// varsayılan birimin fiyatı + sepet butonu. Ürünün tek birimi ve rengi
// yoksa buton doğrudan 1 adet ekler; birden fazla birimi veya renk seçeneği
// varsa alttan bir pencere açılır, renk/birim/miktar oradan seçilir.
export function MobileQuickAdd(props: PurchaseSelectionInput) {
  const { productName, pricingOptions, isOutOfStock } = props;
  const { addItem } = useCart();
  const [open, setOpen] = useState(false);
  const s = usePurchaseSelection(props);
  const primary = pricingOptions?.[0];
  if (!primary) return null;

  const hasChoices = pricingOptions.length > 1 || s.needsColor;
  const disabled = isOutOfStock || (!hasChoices && s.soldOutForSelection);
  const choiceCount = (pricingOptions.length > 1 ? pricingOptions.length : 0) + s.colors.length;

  function handleClick() {
    if (disabled) return;
    if (hasChoices) {
      setOpen(true);
      return;
    }
    addItem({ ...s.buildCartItem(), quantity: 1 });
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
          {s.needsColor ? ` · ${s.colors.length} renk` : choiceCount ? ` · ${pricingOptions.length} seçenek` : ""}
        </p>
        {!hasChoices && s.lowStock && !disabled && (
          <p className="text-[10px] font-semibold text-orange-600">{s.lowStock}</p>
        )}
      </div>
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled}
        aria-label={disabled ? "Stokta yok" : `${productName} sepete ekle`}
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
