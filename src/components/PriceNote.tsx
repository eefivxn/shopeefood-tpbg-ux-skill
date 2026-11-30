import { Info } from 'lucide-react';
import { rememberFocusReturn } from '../a11y/focusReturn';
import { formatRupiah } from '../lib/formatRupiah';
import type { Rupiah, TaxStatus } from '../types/domain';

export interface PriceNoteProps {
  readonly taxStatus: TaxStatus;
  readonly packagingFeePerItem: Rupiah;
  readonly estimate: Rupiah;
  readonly focusKey?: string;
  readonly onOpenInfoSheet?: () => void;
}

export function PriceNote({
  taxStatus,
  packagingFeePerItem,
  estimate,
  focusKey,
  onOpenInfoSheet,
}: PriceNoteProps): JSX.Element {
  const line1 =
    taxStatus === 'NOT_INCLUDED'
      ? 'Belum termasuk pajak 10% + kemasan ' + formatRupiah(packagingFeePerItem) + '.'
      : 'Sudah termasuk pajak. Kemasan ' + formatRupiah(packagingFeePerItem) + '.';

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      data-focus-key={focusKey}
      onClick={(e) => {
        rememberFocusReturn(e.currentTarget);
        onOpenInfoSheet?.();
      }}
      className="block min-h-[44px] w-full rounded-lg bg-stone-100 px-2.5 py-1.5 text-left text-xs leading-4 text-stone-700 hover:bg-stone-200 active:bg-stone-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
    >
      <span className="block truncate">{line1}</span>
      <span className="flex items-center justify-between gap-2 whitespace-nowrap">
        <span className="font-semibold text-stone-900">
          Est. all-in 1 porsi: <span className="tabular-nums">{formatRupiah(estimate)}</span>.
        </span>
        <Info className="h-4 w-4 shrink-0 text-orange-700" aria-hidden="true" />
      </span>
      <span className="sr-only"> Buka penjelasan komponen biaya.</span>
    </button>
  );
}
