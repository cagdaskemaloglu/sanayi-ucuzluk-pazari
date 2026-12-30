"use client";

import { useId } from "react";
import { ShoppingCart } from "lucide-react";
import { QuantityInput } from "@/components/ui/quantity-input";
import { PriceTag } from "@/components/features/product/price-tag";
import { ColorSwatches } from "@/components/features/product/color-swatches";
import { cn } from "@/lib/utils";
import { useCart } from "@/lib/cart/cart-context";
import {
  UNIT_LABELS,
  formatPrice,
  getEffectiveUnitPrice,
  piecesInUnit,
} from "@/lib/pricing";
import {
  usePurchaseSelection,
  type PurchaseSelectionInput,
} from "@/lib/store/use-purchase-selection";

interface CardPurchasePanelProps extends PurchaseSelectionInput {
  /** Sepete eklendikten sonra (ör. mobil seçim penceresini kapatmak için). */
  onAdded?: () => void;
}

const buttonClassName =
  "inline-flex h-9 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-brand-navy-dark px-3 text-sm font-medium text-white transition-colors hover:bg-brand-navy focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";

// Ürün kartının alt kısmı: renk (varsa, zorunlu), birim seçimi
// (adet/kutu/koli/palet), fiyatlar, miktar ve "Ekle". Stok takipli
// ürünlerde miktar stokla sınırlı; az kaldıysa "Son N adet" uyarısı.
export function CardPurchasePanel({ onAdded, ...input }: CardPurchasePanelProps) {
  const { addItem } = useCart();
  // Aynı ürün sayfada iki kez görünebilir (Öne Çıkanlar + liste); her
  // kartın birim seçimi ayrı bir radyo grubu olmalı.
  const radioGroupName = useId();
  const s = usePurchaseSelection(input);
  const { pricingOptions, productName } = input;

  if (!pricingOptions?.length) return null;

  const effectiveUnitPrice = s.selected
    ? getEffectiveUnitPrice(s.selected.price, s.quantity, s.selected.bulkTiers)
    : 0;

  function handleAdd() {
    if (!s.canAdd) return;
    addItem(s.buildCartItem());
    s.setQuantity(1);
    onAdded?.();
  }

  return (
    <div className="mt-auto flex flex-col gap-2">
      {s.needsColor && (
        <ColorSwatches colors={s.colors} selectedKey={s.colorKey} onSelect={s.setColorKey} />
      )}

      <div className="flex flex-col gap-1" role="radiogroup" aria-label="Birim seç">
        {pricingOptions.map((option, index) => {
          const pieces = piecesInUnit(option);
          const isSelected = s.selectedIndex === index;
          const available = !input.isOutOfStock && s.isUnitAvailable(option);
          return (
            <label
              key={index}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-2 rounded-md border px-2 py-1.5 text-xs transition-colors",
                isSelected && available
                  ? "border-brand-navy bg-brand-navy/5"
                  : "border-gray-200 hover:border-gray-300",
                !available && "cursor-default opacity-50"
              )}
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <input
                  type="radio"
                  name={radioGroupName}
                  checked={isSelected && available}
                  disabled={!available}
                  onChange={() => s.setSelectedIndex(index)}
                  className="h-3.5 w-3.5 shrink-0 accent-brand-navy"
                />
                <span className="truncate">
                  <span className="font-medium text-gray-800">
                    {UNIT_LABELS[option.unitType] ?? option.unitType}
                  </span>
                  {pieces > 1 && <span className="text-gray-500"> ({pieces})</span>}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end leading-tight">
                <PriceTag price={option.price} originalPrice={option.originalPrice} />
                {pieces > 1 && option.piecePrice !== undefined && (
                  <span className="text-[10px] text-gray-500">
                    adet {formatPrice(option.piecePrice)}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>

      {s.selected?.bulkTiers && s.selected.bulkTiers.length > 0 && (
        <p className="text-[11px] text-gray-500">
          Toplu alım:{" "}
          {s.selected.bulkTiers
            .slice()
            .sort((a, b) => a.minQuantity - b.minQuantity)
            .map((tier, i) => (
              <span key={i}>
                {i > 0 && " · "}
                {tier.minQuantity}+: {formatPrice(tier.price)}
              </span>
            ))}
        </p>
      )}

      {s.lowStock && !s.soldOutForSelection && (
        <p className="text-[11px] font-semibold text-orange-600">{s.lowStock}</p>
      )}

      {s.soldOutForSelection ? (
        <button type="button" disabled className={buttonClassName}>
          <ShoppingCart className="h-3.5 w-3.5" />
          {s.color ? `${s.color.name} tükendi` : "Stokta Yok"}
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <QuantityInput
            value={s.quantity}
            onChange={s.setQuantity}
            max={s.maxQuantity}
            className="shrink-0 rounded-md border border-gray-300"
            buttonClassName="flex h-9 w-7 items-center justify-center text-gray-600 hover:bg-gray-50"
            inputClassName="h-9 w-10"
            iconClassName="h-3.5 w-3.5"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!s.canAdd}
            className={buttonClassName}
            aria-label={`${productName} sepete ekle — ${formatPrice(effectiveUnitPrice * s.quantity)}`}
          >
            <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
            {s.needsColor && !s.color ? "Renk seçin" : "Ekle"}
          </button>
        </div>
      )}
    </div>
  );
}
