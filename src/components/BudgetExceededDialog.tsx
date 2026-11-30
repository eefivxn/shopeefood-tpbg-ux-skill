import { CircleX } from 'lucide-react';
import { formatPercent, formatRupiah } from '../lib/formatRupiah';
import type { ExceededSnapshot } from '../types/state';
import { Button } from './Button';
import { Modal } from './Modal';

export interface BudgetExceededDialogProps {
  readonly isOpen: boolean;
  readonly snapshot: ExceededSnapshot | null;
  readonly onDismiss: () => void;
  readonly onChangeOrder: () => void;
  readonly onShowAffordable: () => void;
  readonly onContinue: () => void;
}

export function BudgetExceededDialog({
  isOpen,
  snapshot,
  onDismiss,
  onChangeOrder,
  onShowAffordable,
  onContinue,
}: BudgetExceededDialogProps): JSX.Element | null {
  if (!isOpen || snapshot === null) return null;

  const percentLabel = formatPercent(snapshot.projection, snapshot.budget);

  return (
    <Modal
      isOpen={isOpen}
      onDismiss={onDismiss}
      title="Pesanan ini melebihi budget harianmu"
      variant="dialog"
      role="alertdialog"
      initialFocusSelector="[data-initial-focus]"
    >
      <dl className="space-y-1.5 text-sm leading-5">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="min-w-0 break-words text-stone-600">Budget harian</dt>
          <dd className="whitespace-nowrap tabular-nums text-stone-900">
            {formatRupiah(snapshot.budget)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="min-w-0 break-words text-stone-600">Pengeluaran hari ini</dt>
          <dd className="whitespace-nowrap tabular-nums text-stone-900">
            {formatRupiah(snapshot.spentToday)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="min-w-0 break-words text-stone-600">Pesanan ini</dt>
          <dd className="whitespace-nowrap tabular-nums text-stone-900">
            {formatRupiah(snapshot.expectedTotal)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3 border-t border-stone-200 pt-2">
          <dt className="min-w-0 break-words text-stone-600">Proyeksi</dt>
          <dd className="whitespace-nowrap font-semibold tabular-nums text-stone-900">
            {formatRupiah(snapshot.projection)} ({percentLabel})
          </dd>
        </div>
      </dl>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-800">
        <span className="flex items-center gap-2">
          <CircleX className="h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" /> Melebihi budget
        </span>
        <span className="whitespace-nowrap tabular-nums">{formatRupiah(snapshot.exceededBy)}</span>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          data-initial-focus="true"
          onClick={onChangeOrder}
        >
          Ubah pesanan
        </Button>
        <Button
          variant="secondary"
          size="lg"
          className="w-full"
          onClick={onShowAffordable}
        >
          Lihat yang sesuai budget
        </Button>
        <Button
          variant="danger-outline"
          size="lg"
          className="w-full"
          onClick={onContinue}
        >
          Lanjutkan tetap
        </Button>
      </div>
    </Modal>
  );
}
