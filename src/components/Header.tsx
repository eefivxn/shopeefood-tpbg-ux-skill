import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  EllipsisVertical,
  ReceiptText,
  RotateCcw,
  ShoppingCart,
  Wallet,
} from 'lucide-react';
import { rememberFocusReturn } from '../a11y/focusReturn';
import { cx } from '../design/cx';
import { getHeaderBudgetView } from '../lib/budget';
import { formatRupiah } from '../lib/formatRupiah';
import type { Rupiah } from '../types/domain';
import { Button } from './Button';

export interface HeaderProps {
  readonly variant?: 'default' | 'simplified' | 'checkout' | 'receipt';
  readonly budget: Rupiah | null;
  readonly spentToday: Rupiah;
  readonly cartItemCount: number;
  readonly overflowMenuOpen: boolean;
  readonly onOpenBudget: () => void;
  readonly onToggleOverflow: (open: boolean) => void;
  readonly onResetRequested: () => void;
  readonly backTo?: string;
  readonly title?: string;
}

export function Header({
  variant = 'default',
  budget,
  spentToday,
  cartItemCount,
  overflowMenuOpen,
  onOpenBudget,
  onToggleOverflow,
  onResetRequested,
  backTo,
  title,
}: HeaderProps): JSX.Element {
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const budgetView = getHeaderBudgetView(budget, spentToday);

  useEffect(() => {
    if (!overflowMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current !== null &&
        !menuRef.current.contains(event.target as Node) &&
        triggerRef.current !== null &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        onToggleOverflow(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onToggleOverflow(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [overflowMenuOpen, onToggleOverflow]);

  const handleResetClick = () => {
    rememberFocusReturn(triggerRef.current);
    onToggleOverflow(false);
    onResetRequested();
  };

  const isCheckout = variant === 'checkout';

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white">
      <div className="mx-auto flex h-14 w-full max-w-screen-xl items-center gap-2 px-4 md:px-6">
        {isCheckout && backTo !== undefined ? (
          <Link
            to={backTo}
            aria-label="Kembali"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-stone-900 hover:bg-stone-100 active:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
        ) : null}

        {isCheckout && title !== undefined ? (
          <h1 className="text-lg font-semibold leading-6 text-stone-900">{title}</h1>
        ) : (
          <Link
            to="/"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg pr-2 text-base font-bold text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
          >
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-700 text-white">
              <ReceiptText className="h-5 w-5" />
            </span>
            TPBG
          </Link>
        )}

        <div className="min-w-0 flex-1" />

        <button
          type="button"
          onClick={onOpenBudget}
          data-focus-key="budget-trigger"
          className="inline-flex min-h-[44px] min-w-0 items-center gap-1.5 rounded-lg px-2 text-left text-stone-900 hover:bg-stone-100 active:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
        >
          {budgetView.kind === 'NOT_SET' && (
            <>
              <Wallet className="h-5 w-5 shrink-0 text-orange-700" aria-hidden="true" />
              <span className="text-sm font-semibold text-orange-800">Atur budget</span>
            </>
          )}

          {budgetView.kind === 'REMAINING' && (
            <>
              <Wallet className="h-5 w-5 shrink-0 text-orange-700" aria-hidden="true" />
              <span className="flex flex-col leading-tight sm:flex-row sm:items-baseline sm:gap-1">
                <span className="text-xs text-stone-600 sm:text-sm">Sisa budget:</span>{' '}
                <span className="whitespace-nowrap text-sm font-semibold tabular-nums">
                  {formatRupiah(budgetView.amount)}
                </span>
              </span>
            </>
          )}

          {budgetView.kind === 'EXCEEDED' && (
            <>
              <Wallet className="h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
              <span className="flex flex-col leading-tight text-rose-800 sm:flex-row sm:items-baseline sm:gap-1">
                <span className="text-xs sm:text-sm">Budget terlampaui</span>{' '}
                <span className="whitespace-nowrap text-sm font-semibold tabular-nums">
                  {formatRupiah(budgetView.amount)}
                </span>
              </span>
            </>
          )}
        </button>

        <Link
          to="/keranjang"
          aria-label={cartItemCount > 0 ? 'Keranjang, ' + cartItemCount + ' item' : 'Keranjang'}
          className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-stone-900 hover:bg-stone-100 active:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
        >
          <ShoppingCart className="h-6 w-6" aria-hidden="true" />
          {cartItemCount > 0 && (
            <span className="absolute right-0 top-1 min-w-[20px] rounded-full bg-orange-700 px-1.5 text-center text-xs font-bold leading-5 text-white tabular-nums">
              {cartItemCount}
            </span>
          )}
        </Link>

        <div className="relative">
          <Button
            ref={triggerRef}
            variant="icon"
            aria-label="Menu lainnya"
            aria-haspopup="menu"
            aria-expanded={overflowMenuOpen}
            aria-controls="overflow-menu"
            focusKey="overflow-trigger"
            onClick={() => onToggleOverflow(!overflowMenuOpen)}
          >
            <EllipsisVertical className="h-5 w-5" aria-hidden="true" />
          </Button>

          {overflowMenuOpen && (
            <div
              id="overflow-menu"
              ref={menuRef}
              role="menu"
              className="absolute right-0 top-full z-40 mt-1 w-56 rounded-xl border border-stone-200 bg-white p-1 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={handleResetClick}
                className={cx([
                  'flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-stone-900 hover:bg-stone-100 active:bg-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700',
                ])}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset data demo
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
