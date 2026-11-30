import { BUDGET_STATUS } from '../design/budgetStatus';
import { cx } from '../design/cx';
import type { BudgetStatus } from '../types/domain';

export interface BudgetBadgeProps {
  readonly status: BudgetStatus | null;
  readonly size?: 'sm' | 'md';
  readonly className?: string;
}

export function BudgetBadge({ status, size = 'sm', className }: BudgetBadgeProps): JSX.Element | null {
  if (status === null) return null;
  const s = BUDGET_STATUS[status];
  const Icon = s.Icon;

  return (
    <span
      className={cx([
        'inline-flex items-center gap-1 rounded-full border font-semibold',
        size === 'md' ? 'px-3 py-1.5 text-sm' : 'px-2.5 py-1 text-xs',
        s.badge,
        className,
      ])}
    >
      <Icon className={cx(['h-4 w-4 shrink-0', s.icon])} aria-hidden="true" />
      {s.label}
    </span>
  );
}
