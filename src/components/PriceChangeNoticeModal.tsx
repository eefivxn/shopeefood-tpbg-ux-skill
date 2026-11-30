import { ADDRESSES } from '../data/addresses';
import { BUDGET_STATUS } from '../design/budgetStatus';
import { formatDiscount, formatPercent, formatRupiah, formatSignedRupiah } from '../lib/formatRupiah';
import type { Rupiah } from '../types/domain';
import type { PendingPriceChange } from '../types/state';
import { Button } from './Button';
import { Modal } from './Modal';
import { NoticeBanner } from './NoticeBanner';

export interface PriceChangeNoticeModalProps {
  readonly isOpen: boolean;
  readonly pending: PendingPriceChange;
  readonly budget: Rupiah | null;
  readonly onAcknowledge: () => void;
  readonly onRevert: () => void;
}

export function PriceChangeNoticeModal({
  isOpen,
  pending,
  budget,
  onAcknowledge,
  onRevert,
}: PriceChangeNoticeModalProps): JSX.Element | null {
  if (!isOpen) return null;

  const nextAddress = ADDRESSES[pending.nextAddressId];
  const nextAddressLabel = nextAddress !== undefined ? nextAddress.label : pending.nextAddressId;

  const hasStatusChange =
    pending.statusBefore !== null &&
    pending.statusAfter !== null &&
    pending.statusBefore !== pending.statusAfter;

  const percentStr =
    pending.projectionAfter !== null && budget !== null
      ? formatPercent(pending.projectionAfter, budget)
      : '';

  return (
    <Modal
      variant="dialog"
      role="dialog"
      title="Total pesananmu berubah"
      isOpen={isOpen}
      onDismiss={onAcknowledge}
      initialFocusSelector="[data-initial-focus]"
    >
      <dl className="space-y-1.5 text-sm leading-5">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="min-w-0 text-stone-600">Sebelum</dt>
          <dd className="whitespace-nowrap tabular-nums text-stone-900">
            {formatRupiah(pending.previousTotal)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="min-w-0 text-stone-600">Sesudah</dt>
          <dd className="whitespace-nowrap text-base font-bold tabular-nums text-stone-900">
            {formatRupiah(pending.nextTotal)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3 border-t border-stone-200 pt-2">
          <dt className="min-w-0 text-stone-600">Selisih</dt>
          <dd className="whitespace-nowrap font-semibold tabular-nums text-stone-900">
            {formatSignedRupiah(pending.totalDelta)}
          </dd>
        </div>
      </dl>

      <h3 className="mt-4 text-sm font-semibold text-stone-900">Penyebab</h3>
      <p className="mt-1 text-sm leading-5 text-stone-700">
        {'Alamat diganti ke ' + nextAddressLabel}
      </p>

      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-5 text-stone-700">
        {pending.lines.map((line) => {
          if (line.key === 'DELIVERY_FEE') {
            return (
              <li key={line.key}>
                {line.label}:{' '}
                <span className="whitespace-nowrap tabular-nums">{formatRupiah(line.before)}</span>
                {' → '}
                <span className="whitespace-nowrap tabular-nums">{formatRupiah(line.after)}</span>
                {' ('}
                <span className="whitespace-nowrap tabular-nums">{formatSignedRupiah(line.totalEffect)}</span>
                {')'}
              </li>
            );
          }
          if (line.key === 'DELIVERY_DISCOUNT') {
            if (!line.changed) {
              return <li key={line.key}>{line.label}: tidak berubah</li>;
            }
            return (
              <li key={line.key}>
                {line.label}:{' '}
                <span className="whitespace-nowrap tabular-nums">{formatDiscount(line.before)}</span>
                {' → '}
                <span className="whitespace-nowrap tabular-nums">{formatDiscount(line.after)}</span>
                {' ('}
                <span className="whitespace-nowrap tabular-nums">{formatDiscount(line.totalEffect)}</span>
                {')'}
              </li>
            );
          }
          return null;
        })}
      </ul>

      {hasStatusChange && pending.statusBefore !== null && pending.statusAfter !== null && (
        <div className="mt-3">
          <NoticeBanner variant="status">
            {'Berubah dari ' +
              BUDGET_STATUS[pending.statusBefore].label +
              ' menjadi ' +
              BUDGET_STATUS[pending.statusAfter].label +
              (percentStr ? ' (' + percentStr + ').' : '.')}
          </NoticeBanner>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          data-initial-focus="true"
          focusKey="price-change-ack"
          onClick={onAcknowledge}
        >
          Mengerti
        </Button>
        <Button
          variant="secondary"
          size="lg"
          className="w-full"
          onClick={onRevert}
        >
          Kembalikan alamat sebelumnya
        </Button>
      </div>
    </Modal>
  );
}
