import { BUDGET_STATUS } from '../design/budgetStatus';
import { formatRupiah } from '../lib/formatRupiah';
import type { Rupiah } from '../types/domain';
import type { BudgetEvaluation } from '../types/pricing';
import { BudgetBadge } from './BudgetBadge';
import { Button } from './Button';
import { NoticeBanner } from './NoticeBanner';

export interface BudgetTrackerProps {
  readonly budget: Rupiah | null;
  readonly spentToday: Rupiah;
  readonly orderValue: Rupiah;
  readonly evaluation: BudgetEvaluation | null;
  readonly onOpenBudget?: () => void;
}

export function BudgetTracker({
  budget,
  spentToday,
  orderValue,
  evaluation,
  onOpenBudget,
}: BudgetTrackerProps): JSX.Element {
  const rawPercent = evaluation !== null ? evaluation.percentLabel.replace('%', '') : '';
  const statusLiveText =
    evaluation !== null
      ? BUDGET_STATUS[evaluation.status].label + '. Proyeksi ' + rawPercent + ' persen.'
      : '';

  if (budget === null || evaluation === null) {
    return (
      <>
        <div role="status" aria-live="polite" className="sr-only">
          {statusLiveText}
        </div>
        <NoticeBanner variant="brand">
          <div className="space-y-2">
            <p className="font-semibold text-orange-950">Atur budget harianmu</p>
            <p className="text-stone-700">
              Atur budget harianmu agar kami bisa menilai restoran dan pesanan yang sesuai.
            </p>
            {onOpenBudget !== undefined && (
              <Button variant="primary" size="md" onClick={onOpenBudget}>
                Atur budget
              </Button>
            )}
          </div>
        </NoticeBanner>
      </>
    );
  }

  const s = BUDGET_STATUS[evaluation.status];

  let statusSentence = '';
  if (evaluation.status === 'OK') {
    statusSentence = 'Pesanan ini masih aman untuk budget hari ini.';
  } else if (evaluation.status === 'WARN') {
    statusSentence =
      'Pesanan ini hampir menghabiskan budget hari ini. Sisa ' +
      formatRupiah(evaluation.leftover) +
      '.';
  } else {
    statusSentence =
      'Pesanan ini melebihi budget hari ini sebesar ' +
      formatRupiah(evaluation.exceededBy) +
      '.';
  }

  return (
    <section aria-labelledby="tracker-title" className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <div role="status" aria-live="polite" className="sr-only">
        {statusLiveText}
      </div>

      <div className="flex items-center justify-between gap-3">
        <h2 id="tracker-title" className="text-base font-semibold leading-6 text-stone-900">
          Budget hari ini
        </h2>
        <BudgetBadge status={evaluation.status} size="md" />
      </div>

      <div className="mt-3">
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={evaluation.barPercent}
          aria-valuetext={'Proyeksi ' + evaluation.barPercent + ' persen dari budget, status ' + s.label}
          className="relative h-3 w-full overflow-hidden rounded-full bg-stone-200 ring-1 ring-inset ring-stone-300"
        >
          <div
            className={'h-full rounded-full ' + s.fill}
            style={{ width: evaluation.barPercent + '%' }}
          />
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-[80%] w-0.5 -translate-x-1/2 bg-stone-900 ring-1 ring-white"
          />
        </div>
        <div aria-hidden="true" className="relative mt-1 h-4">
          <span className="absolute left-[80%] -translate-x-1/2 text-xs leading-4 text-stone-600">
            80%
          </span>
        </div>
      </div>

      <dl className="mt-2 space-y-1 text-sm leading-5">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="min-w-0 break-words text-stone-600">Pengeluaran hari ini</dt>
          <dd className="whitespace-nowrap tabular-nums text-stone-900">{formatRupiah(spentToday)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="min-w-0 break-words text-stone-600">Pesanan ini</dt>
          <dd className="whitespace-nowrap tabular-nums text-stone-900">{formatRupiah(orderValue)}</dd>
        </div>
      </dl>

      <p className="mt-3 text-sm font-semibold leading-5 text-stone-900">
        Proyeksi:{' '}
        <span className="whitespace-nowrap tabular-nums">{formatRupiah(evaluation.projection)}</span>{' '}
        dari{' '}
        <span className="whitespace-nowrap tabular-nums">{formatRupiah(budget)}</span> (
        <span className="tabular-nums">{evaluation.percentLabel}</span>)
      </p>

      <p className="mt-1 text-sm leading-5 text-stone-700">{statusSentence}</p>
    </section>
  );
}
