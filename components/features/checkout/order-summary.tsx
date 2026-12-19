import { formatPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

// Sepet ve ödeme sayfasındaki tutar özeti:
//   Ürünler (KDV hariç) → KDV → Kargo → Toplam
// Ürün fiyatları KDV dahil girilir; KDV bu fiyatlardan ayrıştırılmıştır,
// yani Ürünler + KDV = ürünlerin KDV dahil toplamı.
export function OrderSummary({
  totalExcludingVat,
  totalVat,
  shippingFee,
  grandTotal,
  className,
}: {
  totalExcludingVat: number;
  totalVat: number;
  shippingFee: number;
  grandTotal: number;
  className?: string;
}) {
  return (
    <dl className={cn("space-y-1.5 text-sm", className)}>
      <div className="flex items-center justify-between text-gray-600">
        <dt>Ürünler (KDV hariç)</dt>
        <dd>{formatPrice(round2(totalExcludingVat))}</dd>
      </div>
      <div className="flex items-center justify-between text-gray-600">
        <dt>KDV</dt>
        <dd>{formatPrice(round2(totalVat))}</dd>
      </div>
      <div className="flex items-center justify-between text-gray-600">
        <dt>Kargo</dt>
        <dd>{shippingFee > 0 ? formatPrice(shippingFee) : "Ücretsiz"}</dd>
      </div>
      <div className="flex items-center justify-between border-t border-gray-200 pt-1.5 text-base font-semibold text-brand-navy">
        <dt>Toplam</dt>
        <dd>{formatPrice(round2(grandTotal))}</dd>
      </div>
    </dl>
  );
}
