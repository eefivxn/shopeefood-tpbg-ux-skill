import { ChevronRight, Ticket } from 'lucide-react';
import { formatDiscount } from '../lib/formatRupiah';
import type { Rupiah, Voucher, VoucherSlot as SlotType } from '../types/domain';
import type { InlineNotice } from '../types/state';
import { Button } from './Button';
import { NoticeBanner } from './NoticeBanner';

export interface VoucherSlotProps {
  readonly foodVoucher: Voucher | null;
  readonly foodDiscount: Rupiah;
  readonly deliveryVoucher: Voucher | null;
  readonly deliveryDiscount: Rupiah;
  readonly inlineNotice: InlineNotice | null;
  readonly onOpenPanel: (slot: SlotType) => void;
  readonly onRemove: (slot: SlotType) => void;
  readonly onDismissNotice?: () => void;
}

export function VoucherSlot({
  foodVoucher,
  foodDiscount,
  deliveryVoucher,
  deliveryDiscount,
  inlineNotice,
  onOpenPanel,
  onRemove,
  onDismissNotice,
}: VoucherSlotProps): JSX.Element {
  return (
    <section aria-labelledby="voucher-title" className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <h2 id="voucher-title" className="text-base font-semibold leading-6 text-stone-900">
        Voucher
      </h2>

      <div className="mt-3 space-y-2">
        {foodVoucher === null ? (
          <button
            type="button"
            data-focus-key="voucher-slot:FOOD"
            onClick={() => onOpenPanel('FOOD')}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-lg border border-stone-500 bg-white px-3 text-left text-sm hover:bg-stone-50 active:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
          >
            <Ticket className="h-5 w-5 shrink-0 text-orange-700" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="text-stone-600">Voucher makanan:</span>{' '}
              <span className="font-semibold text-orange-800">Pilih voucher</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-stone-700" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex min-h-[44px] items-center gap-3 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm">
            <Ticket className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <button
              type="button"
              data-focus-key="voucher-slot:FOOD"
              onClick={() => onOpenPanel('FOOD')}
              className="min-w-0 flex-1 text-left break-words font-semibold text-emerald-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded"
            >
              {foodVoucher.name}
            </button>
            <span className="whitespace-nowrap font-semibold tabular-nums text-emerald-800">
              {formatDiscount(foodDiscount)}
            </span>
            <Button
              variant="ghost"
              className="shrink-0"
              onClick={() => onRemove('FOOD')}
            >
              Lepas
            </Button>
          </div>
        )}

        {deliveryVoucher === null ? (
          <button
            type="button"
            data-focus-key="voucher-slot:DELIVERY"
            onClick={() => onOpenPanel('DELIVERY')}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-lg border border-stone-500 bg-white px-3 text-left text-sm hover:bg-stone-50 active:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
          >
            <Ticket className="h-5 w-5 shrink-0 text-orange-700" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="text-stone-600">Voucher ongkir:</span>{' '}
              <span className="font-semibold text-orange-800">Pilih voucher</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-stone-700" aria-hidden="true" />
          </button>
        ) : (
          <div className="flex min-h-[44px] items-center gap-3 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm">
            <Ticket className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <button
              type="button"
              data-focus-key="voucher-slot:DELIVERY"
              onClick={() => onOpenPanel('DELIVERY')}
              className="min-w-0 flex-1 text-left break-words font-semibold text-emerald-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded"
            >
              {deliveryVoucher.name}
            </button>
            <span className="whitespace-nowrap font-semibold tabular-nums text-emerald-800">
              {formatDiscount(deliveryDiscount)}
            </span>
            <Button
              variant="ghost"
              className="shrink-0"
              onClick={() => onRemove('DELIVERY')}
            >
              Lepas
            </Button>
          </div>
        )}
      </div>

      {inlineNotice !== null && (
        <div className="mt-3">
          <NoticeBanner
            variant={inlineNotice.variant}
            dismissible={onDismissNotice !== undefined}
            onDismiss={onDismissNotice}
          >
            <div className="space-y-1">
              {inlineNotice.messages.map((msg, index) => (
                <p key={index}>{msg}</p>
              ))}
            </div>
          </NoticeBanner>
        </div>
      )}
    </section>
  );
}
