"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { urlForImage } from "@/lib/sanity/image";
import { CardPurchasePanel } from "@/components/features/catalog/card-purchase-panel";
import { MobileQuickAdd } from "@/components/features/catalog/mobile-quick-add";
import { ShippingDayBadge } from "@/components/features/product/shipping-day-badge";
import type { ProductListItem } from "@/lib/sanity/types";

// Ürün kartı. Renk seçenekli üründe seçilen renge fotoğraf tanımlıysa
// kartın fotoğrafı o renge geçer (sepete de o rengin fotoğrafı gider).
export function ProductCard({ product }: { product: ProductListItem }) {
  const isOutOfStock = product.stockStatus === "out_of_stock";
  const [colorKey, setColorKey] = useState<string | null>(null);
  const colorImage = product.colorOptions?.find((color) => color._key === colorKey)?.images?.[0];
  const image = colorImage ?? product.mainImage;
  const imageUrl = image ? urlForImage(image).width(400).height(400).url() : null;

  const purchaseProps = {
    categoryIds: [product.category?._id, product.category?.parent?._id].filter(
      (id): id is string => Boolean(id)
    ),
    productId: product._id,
    productSlug: product.slug,
    productName: product.name,
    imageUrl,
    pricingOptions: product.pricingOptions,
    isOutOfStock,
    vatRate: product.vatRate,
    stockQuantity: product.stockQuantity,
    colorOptions: product.colorOptions,
    selectedColorKey: colorKey,
    onColorChange: setColorKey,
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:shadow-md">
      <Link
        href={`/urun/${product.slug}`}
        className="relative block aspect-square bg-gray-50"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            className="object-contain p-2 sm:p-3"
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 25vw, 18vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-gray-400">
            Görsel yok
          </div>
        )}
        {product.appliedDiscount && !isOutOfStock && (
          <span className="absolute right-1.5 top-1.5 rounded-md bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white sm:right-2 sm:top-2 sm:px-2 sm:py-1 sm:text-xs">
            {product.appliedDiscount.label}
          </span>
        )}
        {isOutOfStock && (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-gray-900/80 px-1.5 py-0.5 text-[10px] font-medium text-white sm:left-2 sm:top-2 sm:px-2 sm:py-1 sm:text-xs">
            Stokta Yok
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-2 sm:gap-2 sm:p-3">
        <Link
          href={`/urun/${product.slug}`}
          className="line-clamp-2 text-xs font-medium text-gray-800 hover:text-brand-navy sm:text-sm"
        >
          {product.name}
        </Link>

        {!isOutOfStock && <ShippingDayBadge />}

        {/* Telefon: kompakt fiyat + sepet butonu (2 sütunlu ızgara). */}
        <div className="flex flex-1 flex-col sm:hidden">
          <MobileQuickAdd {...purchaseProps} />
        </div>
        {/* Tablet/bilgisayar: birim seçimi kartta sabit. */}
        <div className="hidden flex-1 flex-col sm:flex">
          <CardPurchasePanel {...purchaseProps} />
        </div>
      </div>
    </div>
  );
}
