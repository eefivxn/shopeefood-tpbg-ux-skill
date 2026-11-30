import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { ShoppingCart, SearchX } from 'lucide-react';
import { cx } from '../design/cx';

export type EmptyStateVariant = 'cart' | 'budget-filter' | 'search';

export interface EmptyStateProps {
  readonly variant: EmptyStateVariant;
  readonly query?: string;
  readonly title?: string;
  readonly description?: string;
  readonly actions?: React.ReactNode;
  readonly className?: string;
}

export function EmptyState({
  variant,
  query,
  title,
  description,
  actions,
  className,
}: EmptyStateProps): JSX.Element {
  let IconComponent: LucideIcon = ShoppingCart;
  let defaultTitle = '';
  let defaultDesc = '';

  if (variant === 'cart') {
    IconComponent = ShoppingCart;
    defaultTitle = 'Keranjangmu kosong.';
    defaultDesc =
      'Pilih menu dari restoran favoritmu untuk mulai menghitung estimasi biaya dan budget.';
  } else if (variant === 'budget-filter') {
    IconComponent = SearchX;
    defaultTitle = 'Tidak ada restoran yang sesuai budget.';
    defaultDesc = 'Coba naikkan budget harianmu atau matikan filter untuk melihat pilihan lain.';
  } else {
    IconComponent = SearchX;
    defaultTitle = query !== undefined ? "Tidak ada hasil untuk '" + query + "'." : 'Tidak ada hasil.';
    defaultDesc = 'Periksa ejaan kata kunci atau coba kata kunci lain.';
  }

  const finalTitle = title ?? defaultTitle;
  const finalDesc = description ?? defaultDesc;

  return (
    <div
      className={cx([
        'flex flex-col items-center gap-3 rounded-xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center',
        className,
      ])}
    >
      <span
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 text-stone-700"
      >
        <IconComponent className="h-6 w-6" />
      </span>
      <h2 tabIndex={-1} className="text-base font-semibold leading-6 text-stone-900 focus:outline-none">
        {finalTitle}
      </h2>
      {finalDesc.length > 0 && (
        <p className="max-w-prose text-sm leading-5 text-stone-600">{finalDesc}</p>
      )}
      {actions !== undefined && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {actions}
        </div>
      )}
    </div>
  );
}
