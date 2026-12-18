"use client";

import { QuantityInput } from "@/components/ui/quantity-input";
import Image from "next/image";
import Link from "next/link";
import { CreditCard, ShoppingCart, Trash2 } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCart } from "@/lib/cart/cart-context";
import { UNIT_LABELS, formatPrice, priceWithVat } from "@/lib/pricing";
import {
  calculateShippingFee,
  freeShippingCategoryLabel,
  freeShippingEligibleTotal,
  remainingForFreeShipping as getRemainingForFreeShipping,
  type ShippingSettings,
} from "@/lib/shipping";

interface CartSheetProps {
  shipping?: ShippingSettings;
}

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

// Sepet paneli. Tüm fiyatlar KDV DAHİL gösterilir. Sipariş yalnızca kartla
// ödeme (/odeme → PayTR) ile verilir; ad/adres gibi bilgiler ödeme
// sayfasında alınır.
export function CartSheet({ shipping }: CartSheetProps) {
  const {
    items,
    itemsWithVat,
    isOpen,
    setOpen,
    removeItem,
    updateQuantity,
    totalItems,
    totalVatAmount,
    totalPriceIncludingVat,
  } = useCart();

  // Ücretsiz kargo limitine yalnızca kampanyalı kategorilerin ürünleri sayılır.
  const eligibleTotal = freeShippingEligibleTotal(
    itemsWithVat.map((item) => ({
      categoryIds: item.categoryIds,
      totalIncludingVat: item.lineTotalIncludingVat,
    })),
    shipping
  );
  const shippingFee = calculateShippingFee(eligibleTotal, shipping);
  const productsTotal = round2(totalPriceIncludingVat);
  const grandTotal = round2(totalPriceIncludingVat + shippingFee);
  const remainingForFreeShipping =
    shippingFee > 0 ? getRemainingForFreeShipping(eligibleTotal, shipping) : 0;

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      {/* h-dvh: telefonda adres çubuğu açılıp kapanınca da panel ekrana tam
          sığar. pb-0: alt boşluk kaydırılan alanın içinde (güvenli alan dahil). */}
      <SheetContent side="right" className="flex h-dvh w-full flex-col pb-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>
            Sepetim{totalItems > 0 ? ` (${totalItems})` : ""}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-gray-500">
            <ShoppingCart className="h-10 w-10 text-gray-300" />
            <p>Sepetiniz boş</p>
          </div>
        ) : (
          // Ürünler, özet ve buton TEK bir kaydırılabilir alanda (telefonda
          // "Kartla Öde" butonuna her zaman kaydırarak ulaşılabilsin).
          <div className="-mx-6 mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="space-y-4">
              {itemsWithVat.map((item) => {
                const isDiscounted = item.effectiveUnitPrice < item.price;
                const unitPrice = priceWithVat(item.effectiveUnitPrice, item.vatRate);

                return (
                  <div
                    key={item.id}
                    className="flex gap-3 border-b border-gray-100 pb-4"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-gray-200 bg-gray-50">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          className="object-contain p-1"
                          sizes="64px"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[10px] text-gray-400">
                          Görsel yok
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col">
                      <Link
                        href={`/urun/${item.productSlug}`}
                        onClick={() => setOpen(false)}
                        className="line-clamp-2 text-sm font-medium text-gray-800 hover:text-brand-navy"
                      >
                        {item.productName}
                      </Link>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {UNIT_LABELS[item.unitType] ?? item.unitType}
                        {item.piecesPerUnit && item.unitType !== "adet"
                          ? ` (${item.piecesPerUnit} adet)`
                          : ""}{" "}
                        · {formatPrice(unitPrice)}
                        {isDiscounted && (
                          <span className="ml-1 text-green-600">
                            (toplu alım fiyatı)
                          </span>
                        )}
                      </p>

                      <div className="mt-2 flex items-center justify-between">
                        <QuantityInput
                          value={item.quantity}
                          onChange={(quantity) =>
                            updateQuantity(item.id, quantity)
                          }
                          allowRemove
                          className="gap-1.5"
                          buttonClassName="flex h-7 w-7 items-center justify-center rounded border border-gray-300 text-gray-600 hover:bg-gray-50 active:bg-gray-100"
                          inputClassName="h-7 w-12 rounded border border-gray-200"
                          iconClassName="h-3 w-3"
                        />

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-brand-navy">
                            {formatPrice(round2(item.lineTotalIncludingVat))}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="flex h-7 w-7 items-center justify-center text-gray-400 hover:text-red-500 active:text-red-600"
                            aria-label="Kaldır"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 space-y-4 border-t border-gray-200 pt-4">
              <dl className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between text-gray-600">
                  <dt>Ürünler</dt>
                  <dd>{formatPrice(productsTotal)}</dd>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <dt>Kargo</dt>
                  <dd>{shippingFee > 0 ? formatPrice(shippingFee) : "Ücretsiz"}</dd>
                </div>
                <div className="flex items-center justify-between border-t border-gray-200 pt-1.5 text-base font-semibold text-brand-navy">
                  <dt>Toplam</dt>
                  <dd>{formatPrice(grandTotal)}</dd>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <dt>Fiyatlara dahil KDV</dt>
                  <dd>{formatPrice(round2(totalVatAmount))}</dd>
                </div>
              </dl>

              {remainingForFreeShipping > 0 && (
                <p className="rounded-md bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                  {freeShippingCategoryLabel(shipping)}
                  {formatPrice(remainingForFreeShipping)} daha ekleyin, kargo
                  ücretsiz olsun.
                </p>
              )}

              {/* Kartla Öde — /odeme sayfasına yönlendirir (PayTR). */}
              <Link
                href="/odeme"
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-brand-navy px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-navy-dark"
              >
                <CreditCard className="h-4 w-4" />
                Kartla Öde — {formatPrice(grandTotal)}
              </Link>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
