import React from 'react';
import { Check } from 'lucide-react';
import { cx } from '../design/cx';
import { FOCUS } from '../design/focus';

export interface ToggleProps {
  readonly id?: string;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly label: string;
  readonly ariaDisabled?: boolean;
  readonly helperText?: string;
  readonly className?: string;
}

export function Toggle({
  id = 'toggle-budget-filter',
  checked,
  onChange,
  label,
  ariaDisabled = false,
  helperText,
  className,
}: ToggleProps): JSX.Element {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (ariaDisabled) {
      event.preventDefault();
      return;
    }
    onChange(event.target.checked);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLLabelElement>) => {
    if (event.key === ' ' || event.key === 'Spacebar') {
      event.preventDefault();
      if (!ariaDisabled) {
        onChange(!checked);
      }
    }
  };

  return (
    <div className={cx(['space-y-1', className])}>
      <label
        htmlFor={id}
        onKeyDown={handleKeyDown}
        className={cx([
          'inline-flex min-h-[44px] min-w-[44px] items-center gap-2 rounded-lg pr-2 text-sm font-medium select-none',
          FOCUS,
          ariaDisabled
            ? 'cursor-not-allowed text-stone-600 opacity-50 aria-disabled:opacity-50 aria-disabled:cursor-not-allowed'
            : 'cursor-pointer text-stone-900 hover:bg-stone-100',
        ])}
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={handleChange}
          aria-disabled={ariaDisabled ? 'true' : undefined}
          className={cx(['peer sr-only', FOCUS])}
        />
        <span
          className={cx([
            'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2',
            checked ? 'border-orange-700 bg-orange-700' : 'border-stone-500 bg-white',
            ariaDisabled ? 'opacity-50 cursor-not-allowed aria-disabled:opacity-50' : '',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-orange-700 peer-focus-visible:ring-offset-2',
          ])}
          aria-hidden="true"
        >
          {checked ? (
            <Check
              className="h-4 w-4 text-white"
              aria-hidden="true"
            />
          ) : null}
        </span>
        {label}
      </label>
      {helperText !== undefined && (
        <p className="text-xs leading-4 text-stone-600">{helperText}</p>
      )}
    </div>
  );
}
