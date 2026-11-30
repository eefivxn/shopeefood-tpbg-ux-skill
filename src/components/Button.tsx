import React from 'react';
import { cx } from '../design/cx';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'danger-outline'
  | 'ghost'
  | 'ghost-danger'
  | 'icon';

export type ButtonSize = 'md' | 'lg';

const VARIANT_BASE: Record<ButtonVariant, string> = {
  primary: 'bg-orange-700 text-white active:bg-orange-900 disabled:bg-stone-200 disabled:text-stone-600',
  secondary: 'border-2 border-orange-700 bg-white text-orange-800 active:bg-orange-100 disabled:border-stone-300 disabled:bg-stone-100 disabled:text-stone-600',
  'danger-outline': 'border-2 border-rose-700 bg-white text-rose-800 active:bg-rose-100 disabled:border-stone-300 disabled:bg-stone-100 disabled:text-stone-600',
  ghost: 'bg-transparent text-stone-800 active:bg-stone-200 disabled:text-stone-600',
  'ghost-danger': 'bg-transparent text-rose-800 active:bg-rose-100',
  icon: 'min-w-[44px] px-0 bg-transparent text-stone-800 active:bg-stone-200',
};

const VARIANT_HOVER: Record<ButtonVariant, string> = {
  primary: 'hover:bg-orange-800',
  secondary: 'hover:bg-orange-50',
  'danger-outline': 'hover:bg-rose-50',
  ghost: 'hover:bg-stone-100',
  'ghost-danger': 'hover:bg-rose-50',
  icon: 'hover:bg-stone-100',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-[44px] px-4 text-sm',
  lg: 'min-h-[48px] px-5 text-base',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly ariaDisabled?: boolean;
  readonly focusKey?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    ariaDisabled = false,
    focusKey,
    className,
    disabled,
    onClick,
    type = 'button',
    children,
    ...rest
  },
  ref,
) {
  const isInactive = disabled || ariaDisabled;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (ariaDisabled) {
      event.preventDefault();
      return;
    }
    if (onClick !== undefined) {
      onClick(event);
    }
  };

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-disabled={ariaDisabled ? 'true' : undefined}
      data-focus-key={focusKey}
      onClick={handleClick}
      className={cx([
        'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed',
        SIZE_CLASSES[size],
        VARIANT_BASE[variant],
        !isInactive ? VARIANT_HOVER[variant] : '',
        ariaDisabled ? 'aria-disabled:opacity-50 aria-disabled:cursor-not-allowed' : '',
        className,
      ])}
      {...rest}
    >
      {children}
    </button>
  );
});
