import React from 'react';
import { Search, X } from 'lucide-react';
import { cx } from '../design/cx';

export interface SearchFieldProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly onClear?: () => void;
  readonly onSubmit?: () => void;
  readonly placeholder?: string;
  readonly className?: string;
  readonly id?: string;
}

export function SearchField({
  value,
  onChange,
  onClear,
  onSubmit,
  placeholder = 'Cari restoran atau menu...',
  className,
  id = 'search-input',
}: SearchFieldProps): JSX.Element {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && onSubmit !== undefined) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className={cx(['relative', className])}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-600"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="h-11 w-full min-w-0 rounded-lg border border-stone-500 bg-white pl-10 pr-11 text-base text-stone-900 placeholder:text-stone-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
      />
      {value.length > 0 && onClear !== undefined && (
        <button
          type="button"
          aria-label="Hapus kata kunci"
          onClick={onClear}
          className="absolute right-0 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-lg text-stone-700 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
