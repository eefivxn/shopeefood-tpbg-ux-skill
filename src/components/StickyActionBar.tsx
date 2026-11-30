import { formatRupiah } from '../lib/formatRupiah';
import type { Rupiah } from '../types/domain';
import { Button } from './Button';

export type StickyActionPlacement = 'inlineLg' | 'fixed';

export interface StickyActionBarProps {
  readonly placement?: StickyActionPlacement;
  readonly variant: 'cart-summary' | 'action-button';
  readonly itemCount?: number;
  readonly subtotal?: Rupiah;
  readonly buttonLabel?: string;
  readonly onAction: () => void;
  readonly disabled?: boolean;
  readonly ariaDisabled?: boolean;
  readonly focusKey?: string;
}

export function StickyActionBar({
  placement = 'inlineLg',
  variant,
  itemCount = 0,
  subtotal = 0,
  buttonLabel = 'Lanjut ke Checkout',
  onAction,
  disabled = false,
  ariaDisabled = false,
  focusKey,
}: StickyActionBarProps): JSX.Element {
  const containerClass =
    placement === 'inlineLg'
      ? 'fixed inset-x-0 bottom-0 z-30 border-t border-stone-300 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg md:px-6 lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none'
      : 'fixed inset-x-0 bottom-0 z-30 border-t border-stone-300 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg md:px-6';

  return (
    <footer aria-label="Ringkasan keranjang" className={containerClass}>
      <div className="mx-auto w-full max-w-screen-xl md:max-w-2xl lg:max-w-none">
        {variant === 'cart-summary' ? (
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 text-sm leading-5 text-stone-900">
              <span>{itemCount} item</span> ·{' '}
              <span>
                Subtotal item{' '}
                <span className="whitespace-nowrap font-semibold tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
              </span>
            </p>
            <Button
              variant="primary"
              size="lg"
              className="shrink-0"
              onClick={onAction}
              disabled={disabled}
              ariaDisabled={ariaDisabled}
              focusKey={focusKey}
            >
              Lihat Keranjang
            </Button>
          </div>
        ) : (
          <Button
            variant="primary"
            size="lg"
            className="w-full tabular-nums"
            onClick={onAction}
            disabled={disabled}
            ariaDisabled={ariaDisabled}
            focusKey={focusKey}
          >
            {buttonLabel}
          </Button>
        )}
      </div>
    </footer>
  );
}
