"use client";

import { useState } from "react";
import { availablePieces, lowStockLabel, maxUnits } from "@/lib/stock";
import type { CartItem } from "@/lib/cart/types";
import type { ColorOption, PricingOption } from "@/lib/sanity/types";

// Ürün kartı ve ürün sayfasının ortak satın alma seçimi: renk (varsa
// zorunlu), birim (adet/kutu/koli/palet), miktar ve stok sınırları.
//
// - Stok seçilen renge göre hesaplanır (renkli üründe renk seçilene kadar
//   sınır bilinmez); bir birimden hiç alınamıyorsa (ör. 10 adet kaldı,
//   koli 24'lük) o birim seçilemez.
// - Renk seçimi isteğe bağlı olarak dışarıdan kontrol edilebilir (ürün
//   fotoğrafını renge göre değiştirmek için).

export interface PurchaseSelectionInput {
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl: string | null;
  pricingOptions: PricingOption[];
  isOutOfStock: boolean;
  vatRate?: number;
  categoryIds?: string[];
  stockQuantity?: number | null;
  colorOptions?: ColorOption[] | null;
  /** Dışarıdan kontrol edilen renk seçimi (verilmezse içeride tutulur). */
  selectedColorKey?: string | null;
  onColorChange?: (key: string) => void;
}

export function usePurchaseSelection(input: PurchaseSelectionInput) {
  const colors = input.colorOptions ?? [];
  const needsColor = colors.length > 0;

  const [internalColorKey, setInternalColorKey] = useState<string | null>(null);
  const colorKey = input.selectedColorKey !== undefined ? input.selectedColorKey : internalColorKey;
  const setColorKey = (key: string) => {
    setInternalColorKey(key);
    input.onColorChange?.(key);
  };
  const color = colors.find((option) => option._key === colorKey);

  const pieces = availablePieces(
    {
      stockStatus: input.isOutOfStock ? "out_of_stock" : "in_stock",
      stockQuantity: input.stockQuantity,
      colorOptions: input.colorOptions,
    },
    colorKey
  );
  const unitMax = (option: PricingOption) => maxUnits(pieces, option);
  const isUnitAvailable = (option: PricingOption) => unitMax(option) !== 0;

  const [preferredIndex, setSelectedIndex] = useState(0);
  // Tercih edilen birim stok yüzünden alınamıyorsa ilk alınabilir birime geç.
  const selectedIndex =
    input.pricingOptions[preferredIndex] && isUnitAvailable(input.pricingOptions[preferredIndex])
      ? preferredIndex
      : Math.max(0, input.pricingOptions.findIndex(isUnitAvailable));
  const selected = input.pricingOptions[selectedIndex];

  const maxQuantity = selected ? unitMax(selected) : null;
  const [rawQuantity, setQuantity] = useState(1);
  const quantity = maxQuantity !== null && maxQuantity >= 1 ? Math.min(rawQuantity, maxQuantity) : rawQuantity;

  const soldOutForSelection =
    input.isOutOfStock || (pieces !== null && (!selected || unitMax(selected) === 0));
  const canAdd = Boolean(selected) && !soldOutForSelection && (!needsColor || Boolean(color));

  function buildCartItem(): Omit<CartItem, "quantity"> & { quantity: number } {
    return {
      id: `${input.productId}-${selected.unitType}${color ? `-${color._key}` : ""}`,
      productId: input.productId,
      productSlug: input.productSlug,
      productName: input.productName,
      imageUrl: input.imageUrl,
      unitType: selected.unitType,
      piecesPerUnit: selected.piecesPerUnit,
      price: selected.price,
      bulkTiers: selected.bulkTiers,
      vatRate: input.vatRate,
      categoryIds: input.categoryIds,
      ...(color ? { colorKey: color._key, colorName: color.name } : {}),
      maxQuantity,
      quantity,
    };
  }

  return {
    colors,
    needsColor,
    colorKey,
    color,
    setColorKey,
    pieces,
    lowStock: lowStockLabel(pieces),
    unitMax,
    isUnitAvailable,
    selectedIndex,
    setSelectedIndex,
    selected,
    quantity,
    setQuantity,
    maxQuantity,
    soldOutForSelection,
    canAdd,
    buildCartItem,
  };
}
