import { useState } from 'react';
import { Ban } from 'lucide-react';
import { cx } from '../design/cx';
import { formatRupiah } from '../lib/formatRupiah';
import { voucherReasonMessage } from '../lib/voucherCopy';
import type { RestaurantId, Rupiah, Voucher, VoucherId, VoucherSlot } from '../types/domain';
import type { VoucherEvaluation } from '../types/pricing';
import { Button } from './Button';

export interface VoucherItemWithEval {
  readonly voucher: Voucher;
  readonly evaluation: VoucherEvaluation;
}

export interface VoucherPanelProps {
  readonly slot: VoucherSlot;
  readonly restaurantId: RestaurantId;
  readonly items: readonly VoucherItemWithEval[];
  readonly currentlyAppliedId: VoucherId | null;
  readonly onApply: (voucherId: VoucherId) => void;
  readonly previewTotal: Rupiah;
}

export function VoucherPanel({
  slot,
  items,
  currentlyAppliedId,
  onApply,
  previewTotal,
}: VoucherPanelProps): JSX.Element {
  const eligibleItems = items.filter((i) => i.evaluation.eligible);
  const ineligibleItems = items.filter((i) => !i.evaluation.eligible);

  const [selectedId, setSelectedId] = useState<VoucherId | null>(
    currentlyAppliedId ?? (eligibleItems[0] !== undefined ? eligibleItems[0].voucher.id : null),
  );

  const handleApply = () => {
    if (selectedId !== null) {
      onApply(selectedId);
    }
  };

  return (
    <div className="space-y-4">
      {eligibleItems.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wide text-stone-600">
            Voucher dapat dipakai
          </legend>
          {eligibleItems.map(({ voucher }) => {
            const isSelected = selectedId === voucher.id;
            const valueText =
              voucher.valueType === 'PERCENT'
                ? voucher.percent + '%'
                : formatRupiah(voucher.value);

            return (
              <label
                key={voucher.id}
                data-checked={isSelected ? 'true' : 'false'}
                className={cx([
                  'group flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border-2 bg-white p-3',
                  isSelected ? 'border-orange-700 bg-orange-50' : 'border-stone-300 hover:border-stone-500',
                ])}
              >
                <input
                  type="radio"
                  name={'voucher-radio-' + slot}
                  checked={isSelected}
                  onChange={() => setSelectedId(voucher.id)}
                  className="peer sr-only"
                />
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-stone-500 bg-white peer-checked:border-orange-700 peer-checked:bg-orange-700 peer-checked:[&>span]:opacity-100 peer-focus-visible:ring-2 peer-focus-visible:ring-orange-700 peer-focus-visible:ring-offset-2">
                  <span className="h-2 w-2 rounded-full bg-white opacity-0" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-sm font-semibold text-stone-900">
                    {voucher.name} · {valueText}
                  </span>
                  <span className="block text-xs leading-4 text-stone-600">
                    Min. belanja {formatRupiah(voucher.minSubtotal)}
                    {voucher.maxDiscount !== null ? ' · Maks. ' + formatRupiah(voucher.maxDiscount) : ''}
                  </span>
                </span>
              </label>
            );
          })}
        </fieldset>
      )}

      {ineligibleItems.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">
            Voucher belum dapat dipakai
          </p>
          {ineligibleItems.map(({ voucher, evaluation }) => {
            const valueText =
              voucher.valueType === 'PERCENT'
                ? voucher.percent + '%'
                : formatRupiah(voucher.value);
            const reasonText = !evaluation.eligible ? voucherReasonMessage(evaluation) : '';

            return (
              <div
                key={voucher.id}
                aria-disabled="true"
                className="flex gap-3 rounded-xl border-2 border-stone-200 bg-stone-50 p-3"
              >
                <Ban className="mt-0.5 h-5 w-5 shrink-0 text-stone-600" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold text-stone-700">
                    {voucher.name} · {valueText}
                  </p>
                  <p className="text-sm leading-5 text-stone-700">{reasonText}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="pt-2">
        <p aria-live="polite" className="text-sm text-stone-700">
          Total menjadi{' '}
          <span className="whitespace-nowrap font-semibold tabular-nums text-stone-900">
            {formatRupiah(previewTotal)}
          </span>
        </p>
        <div className="mt-3">
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            ariaDisabled={selectedId === null}
            onClick={handleApply}
          >
            Terapkan
          </Button>
        </div>
      </div>
    </div>
  );
}
