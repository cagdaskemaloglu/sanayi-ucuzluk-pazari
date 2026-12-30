"use client";

import { QuantityInput } from "@/components/ui/quantity-input";
import { useId } from "react";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCart } from "@/lib/cart/cart-context";
import {
  UNIT_LABELS,
  formatPrice,
  getEffectiveUnitPrice,
  piecesInUnit,
} from "@/lib/pricing";
import { urlForImage } from "@/lib/sanity/image";
import { PriceTag } from "@/components/features/product/price-tag";
import { ColorSwatches } from "@/components/features/product/color-swatches";
import { useSelectedColor } from "@/components/features/product/selected-color";
import {
  usePurchaseSelection,
  type PurchaseSelectionInput,
} from "@/lib/store/use-purchase-selection";

type ProductPricingSelectorProps = Omit<PurchaseSelectionInput, "selectedColorKey" | "onColorChange">;

// Ürün sayfasındaki satın alma bölümü: renk (varsa, zorunlu), birim,
// miktar ve "Sepete Ekle". Renk seçimi galeriyle paylaşılır (seçilen rengin
// fotoğrafları gösterilir). Stok takipli ürünlerde miktar stokla sınırlı.
export function ProductPricingSelector(props: ProductPricingSelectorProps) {
  const { addItem } = useCart();
  const radioGroupName = useId();
  const { colorKey, setColorKey } = useSelectedColor();

  // Sepette o rengin fotoğrafı görünsün.
  const colorImage = props.colorOptions?.find((color) => color._key === colorKey)?.images?.[0];
  const imageUrl = colorImage ? urlForImage(colorImage).width(400).height(400).url() : props.imageUrl;

  const s = usePurchaseSelection({
    ...props,
    imageUrl,
    selectedColorKey: colorKey,
    onColorChange: setColorKey,
  });
  const { pricingOptions, isOutOfStock } = props;

  const effectiveUnitPrice = s.selected
    ? getEffectiveUnitPrice(s.selected.price, s.quantity, s.selected.bulkTiers)
    : 0;
  const isBulkDiscountApplied = s.selected ? effectiveUnitPrice < s.selected.price : false;

  function handleAddToCart() {
    if (!s.canAdd) return;
    addItem(s.buildCartItem());
    s.setQuantity(1);
  }

  return (
    <div>
      {s.needsColor && (
        <div className="mb-4">
          <ColorSwatches colors={s.colors} selectedKey={s.colorKey} onSelect={s.setColorKey} size="md" />
        </div>
      )}

      <p className="text-sm font-medium text-gray-700">
        Satış Birimi Seç <span className="font-normal text-gray-400">(fiyatlara KDV dahildir)</span>
      </p>
      <div className="mt-2 flex flex-col gap-2">
        {pricingOptions.map((option, index) => {
          const available = !isOutOfStock && s.isUnitAvailable(option);
          const isSelected = s.selectedIndex === index && available;
          return (
            <label
              key={index}
              className={cn(
                "flex cursor-pointer flex-col gap-1 rounded-md border px-4 py-3 text-sm transition-colors",
                isSelected ? "border-brand-navy bg-brand-navy/5" : "border-gray-200 hover:border-gray-300",
                !available && "cursor-default opacity-50"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={radioGroupName}
                    checked={isSelected}
                    disabled={!available}
                    onChange={() => s.setSelectedIndex(index)}
                    className="h-4 w-4 accent-brand-navy"
                  />
                  <span className="font-medium text-gray-800">
                    {UNIT_LABELS[option.unitType] ?? option.unitType}
                  </span>
                  {piecesInUnit(option) > 1 && (
                    <span className="text-gray-500">({option.piecesPerUnit} adet)</span>
                  )}
                </span>
                <span className="flex flex-col items-end">
                  <PriceTag price={option.price} originalPrice={option.originalPrice} />
                  {piecesInUnit(option) > 1 && option.piecePrice !== undefined && (
                    <span className="text-xs text-gray-500">
                      adet başı {formatPrice(option.piecePrice)}
                    </span>
                  )}
                </span>
              </div>

              {option.bulkTiers && option.bulkTiers.length > 0 && (
                <p className="ml-6 text-xs text-gray-500">
                  Toplu alım:{" "}
                  {option.bulkTiers
                    .slice()
                    .sort((a, b) => a.minQuantity - b.minQuantity)
                    .map((tier, i) => (
                      <span key={i}>
                        {i > 0 && " · "}
                        {tier.minQuantity}+{" "}
                        {(UNIT_LABELS[option.unitType] ?? option.unitType).toLocaleLowerCase("tr-TR")}
                        : {formatPrice(tier.price)}
                      </span>
                    ))}
                </p>
              )}
            </label>
          );
        })}
      </div>

      {s.lowStock && !s.soldOutForSelection && (
        <p className="mt-3 text-sm font-semibold text-orange-600">
          {s.lowStock} kaldı{s.color ? ` (${s.color.name})` : ""}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        {!s.soldOutForSelection && (
          <QuantityInput
            value={s.quantity}
            onChange={s.setQuantity}
            max={s.maxQuantity}
            className="self-start rounded-md border border-gray-300 sm:self-auto"
            buttonClassName="flex h-11 w-10 items-center justify-center text-gray-600 hover:bg-gray-50"
            inputClassName="h-11 w-14"
          />
        )}

        <Button
          variant="accent"
          size="lg"
          disabled={!s.canAdd}
          onClick={handleAddToCart}
          className="flex-1 gap-2"
        >
          <ShoppingCart className="h-4 w-4" />
          {s.soldOutForSelection
            ? s.color
              ? `${s.color.name} tükendi`
              : "Stokta Yok"
            : s.needsColor && !s.color
              ? "Lütfen renk seçin"
              : `Sepete Ekle — ${formatPrice(effectiveUnitPrice * s.quantity)}`}
        </Button>
      </div>

      {isBulkDiscountApplied && (
        <p className="mt-2 text-xs font-medium text-green-600">
          Toplu alım indirimi uygulandı — birim fiyat {formatPrice(effectiveUnitPrice)}
        </p>
      )}
    </div>
  );
}
