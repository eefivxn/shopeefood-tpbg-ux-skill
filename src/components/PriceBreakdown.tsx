import { Equal, Info } from 'lucide-react';
import { formatDiscount, formatRupiah } from '../lib/formatRupiah';
import type { OrderBreakdown } from '../types/pricing';

export interface PriceBreakdownProps {
  readonly breakdown: OrderBreakdown;
  readonly readOnly?: boolean;
  readonly zeroDeltaMarker?: 'checkout' | 'receipt' | 'none';
  readonly onOpenInfoSheet?: () => void;
}

export function PriceBreakdown({
  breakdown,
  readOnly = false,
  zeroDeltaMarker = 'none',
  onOpenInfoSheet,
}: PriceBreakdownProps): JSX.Element {
  const isTaxZeroAndIncluded = breakdown.tax === 0 && breakdown.taxableSubtotal === 0 && breakdown.itemCount > 0;

  return (
    <section aria-labelledby="rincian-title" className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 id="rincian-title" className="text-base font-semibold leading-6 text-stone-900">
          Rincian Biaya
        </h2>
        {!readOnly && onOpenInfoSheet !== undefined && (
          <button
            type="button"
            onClick={onOpenInfoSheet}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-orange-700 underline underline-offset-2 hover:text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
          >
            <Info className="h-4 w-4" aria-hidden="true" /> Info
          </button>
        )}
      </div>

      <dl className="mt-2 divide-y divide-transparent">
        <div className="flex items-baseline justify-between gap-3 py-1.5">
          <dt className="min-w-0 break-words text-sm leading-5 text-stone-700 md:text-base md:leading-6">
            Subtotal item
          </dt>
          <dd className="whitespace-nowrap text-sm leading-5 tabular-nums text-stone-900 md:text-base md:leading-6">
            {formatRupiah(breakdown.subtotal)}
          </dd>
        </div>

        <div className="py-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="min-w-0 break-words text-sm leading-5 text-stone-700 md:text-base md:leading-6">
              Pajak restoran (10%)
            </dt>
            <dd className="whitespace-nowrap text-sm leading-5 tabular-nums text-stone-900 md:text-base md:leading-6">
              {formatRupiah(breakdown.tax)}
            </dd>
          </div>
          {isTaxZeroAndIncluded && (
            <p className="mt-0.5 text-xs leading-4 text-stone-600">
              Semua item sudah termasuk pajak
            </p>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-3 py-1.5">
          <dt className="min-w-0 break-words text-sm leading-5 text-stone-700 md:text-base md:leading-6">
            Biaya kemasan
          </dt>
          <dd className="whitespace-nowrap text-sm leading-5 tabular-nums text-stone-900 md:text-base md:leading-6">
            {formatRupiah(breakdown.packaging)}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-3 py-1.5">
          <dt className="min-w-0 break-words text-sm leading-5 text-stone-700 md:text-base md:leading-6">
            Ongkos kirim
          </dt>
          <dd className="whitespace-nowrap text-sm leading-5 tabular-nums text-stone-900 md:text-base md:leading-6">
            {formatRupiah(breakdown.deliveryFee)}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-3 py-1.5">
          <dt className="min-w-0 break-words text-sm leading-5 text-stone-700 md:text-base md:leading-6">
            Biaya layanan
          </dt>
          <dd className="whitespace-nowrap text-sm leading-5 tabular-nums text-stone-900 md:text-base md:leading-6">
            {formatRupiah(breakdown.serviceFee)}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-3 py-1.5">
          <dt className="min-w-0 break-words text-sm leading-5 text-stone-700 md:text-base md:leading-6">
            Diskon voucher makanan
          </dt>
          <dd className="whitespace-nowrap text-sm leading-5 tabular-nums text-emerald-800 md:text-base md:leading-6">
            {formatDiscount(breakdown.foodDiscount)}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-3 py-1.5">
          <dt className="min-w-0 break-words text-sm leading-5 text-stone-700 md:text-base md:leading-6">
            Diskon voucher ongkir
          </dt>
          <dd className="whitespace-nowrap text-sm leading-5 tabular-nums text-emerald-800 md:text-base md:leading-6">
            {formatDiscount(breakdown.deliveryDiscount)}
          </dd>
        </div>

        <div
          aria-live="polite"
          aria-atomic="true"
          className="mt-2 flex items-baseline justify-between gap-3 border-t border-stone-300 pt-3"
        >
          <dt className="text-base font-semibold leading-6 text-stone-900">TOTAL</dt>
          <dd className="whitespace-nowrap text-lg font-bold leading-7 tabular-nums text-stone-900 md:text-xl">
            {formatRupiah(breakdown.total)}
          </dd>
        </div>
      </dl>

      {zeroDeltaMarker === 'checkout' && (
        <p className="mt-3 flex items-center gap-1.5 text-xs leading-4 text-stone-600">
          <Equal className="h-4 w-4 shrink-0" aria-hidden="true" /> Sama dengan Keranjang · Selisih Rp0
        </p>
      )}

      {zeroDeltaMarker === 'receipt' && (
        <p className="mt-3 flex items-center gap-1.5 text-xs leading-4 text-stone-600">
          <Equal className="h-4 w-4 shrink-0" aria-hidden="true" /> Selisih dari Keranjang: Rp0
        </p>
      )}
    </section>
  );
}
