import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { BUDGET_STATUS } from '../design/budgetStatus';
import { cx } from '../design/cx';
import type { BudgetStatus } from '../types/domain';

export type NoticeBannerVariant = 'info' | 'brand' | 'success' | 'warning' | 'error' | 'status';

export interface NoticeBannerProps {
  readonly variant: NoticeBannerVariant;
  readonly status?: BudgetStatus;
  readonly dismissible?: boolean;
  readonly onDismiss?: () => void;
  readonly children: React.ReactNode;
  readonly className?: string;
}

export function NoticeBanner({
  variant,
  status,
  dismissible = false,
  onDismiss,
  children,
  className,
}: NoticeBannerProps): JSX.Element {
  let variantClass = '';
  let iconClass = '';
  let IconComponent: LucideIcon = Info;
  let role: string | undefined = 'status';

  if (variant === 'status' && status !== undefined) {
    const s = BUDGET_STATUS[status];
    variantClass = s.banner;
    iconClass = s.icon;
    IconComponent = s.Icon;
    role = undefined;
  } else if (variant === 'brand') {
    variantClass = 'border-orange-200 bg-orange-50 text-orange-900';
    iconClass = 'text-orange-700';
    IconComponent = Info;
    role = undefined;
  } else if (variant === 'success') {
    variantClass = 'border-emerald-300 bg-emerald-50 text-emerald-800';
    iconClass = 'text-emerald-700';
    IconComponent = CircleCheck;
    role = 'status';
  } else if (variant === 'warning') {
    variantClass = 'border-amber-300 bg-amber-50 text-amber-900';
    iconClass = 'text-amber-700';
    IconComponent = TriangleAlert;
    role = 'status';
  } else if (variant === 'error') {
    variantClass = 'border-rose-300 bg-rose-50 text-rose-800';
    iconClass = 'text-rose-700';
    IconComponent = CircleAlert;
    role = 'alert';
  } else {
    variantClass = 'border-stone-300 bg-stone-100 text-stone-900';
    iconClass = 'text-stone-700';
    IconComponent = Info;
    role = 'status';
  }

  return (
    <div
      role={role}
      className={cx(['flex gap-3 rounded-lg border p-3 text-sm leading-5', variantClass, className])}
    >
      <IconComponent className={cx(['mt-0.5 h-5 w-5 shrink-0', iconClass])} aria-hidden="true" />
      <div className="min-w-0 flex-1 break-words">{children}</div>
      {dismissible && onDismiss !== undefined && (
        <button
          type="button"
          aria-label="Tutup"
          onClick={onDismiss}
          className="-m-1 inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
