import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { cx } from '../design/cx';

export interface QuantityStepperProps {
  readonly menuItemId?: string;
  readonly itemName: string;
  readonly qty: number;
  readonly onIncrement: () => void;
  readonly onDecrement: () => void;
  readonly className?: string;
}

export function QuantityStepper({
  menuItemId,
  itemName,
  qty,
  onIncrement,
  onDecrement,
  className,
}: QuantityStepperProps): JSX.Element {
  const isAtMax = qty >= 99;

  const handleIncrement = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isAtMax) {
      event.preventDefault();
      return;
    }
    onIncrement();
  };

  return (
    <div className={cx(['inline-flex items-center rounded-lg border border-stone-500 bg-white', className])}>
      <button
        type="button"
        onClick={onDecrement}
        aria-label={
          qty === 1
            ? 'Hapus ' + itemName + ' dari keranjang'
            : 'Kurangi jumlah ' + itemName
        }
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-l-lg text-stone-900 hover:bg-stone-100 active:bg-stone-200 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:text-stone-600"
      >
        {qty === 1 ? (
          <Trash2 className="h-5 w-5 text-rose-800" aria-hidden="true" />
        ) : (
          <Minus className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      <span
        aria-live="polite"
        className="min-w-[2.5rem] px-1 text-center text-base font-semibold tabular-nums text-stone-900"
      >
        {qty}
      </span>

      <button
        type="button"
        onClick={handleIncrement}
        aria-disabled={isAtMax ? 'true' : undefined}
        data-focus-key={menuItemId !== undefined ? 'add-item:' + menuItemId : undefined}
        aria-label={'Tambah jumlah ' + itemName}
        className={cx([
          'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-r-lg text-stone-900 active:bg-stone-200 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2',
          !isAtMax ? 'hover:bg-stone-100' : 'aria-disabled:opacity-50 aria-disabled:cursor-not-allowed',
        ])}
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
