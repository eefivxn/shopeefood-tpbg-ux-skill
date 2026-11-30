import { ChevronDown } from 'lucide-react';
import type { SortMode } from '../types/domain';
import { cx } from '../design/cx';
import { FOCUS } from '../design/focus';
import { Toggle } from './Toggle';

export interface FilterSortBarProps {
  readonly budgetFilterOn: boolean;
  readonly onBudgetFilterChange: (on: boolean) => void;
  readonly budgetIsSet: boolean;
  readonly sortMode: SortMode;
  readonly onSortChange: (mode: SortMode) => void;
  readonly resultCountText?: string;
}

export function FilterSortBar({
  budgetFilterOn,
  onBudgetFilterChange,
  budgetIsSet,
  sortMode,
  onSortChange,
  resultCountText,
}: FilterSortBarProps): JSX.Element {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Toggle
          id="budget-filter-toggle"
          label="Sesuai Budget Saya"
          checked={budgetFilterOn}
          onChange={onBudgetFilterChange}
          ariaDisabled={!budgetIsSet}
          helperText={!budgetIsSet ? 'Atur budget untuk memakai filter ini' : undefined}
        />

        <div className="relative inline-flex items-center gap-2">
          <label htmlFor="urut" className="text-sm text-stone-600">
            Urutkan:
          </label>
          <div className="relative">
            <select
              id="urut"
              value={sortMode}
              onChange={(e) => onSortChange(e.target.value as SortMode)}
              className={cx([
                'min-h-[44px] appearance-none rounded-lg border border-stone-500 bg-white py-2 pl-3 pr-9 text-sm font-medium text-stone-900',
                FOCUS,
              ])}
            >
              <option value="default">Default</option>
              <option value="cheapest-all-in">Termurah (all-in)</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-700"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {resultCountText !== undefined && (
        <p aria-live="polite" className="mt-2 text-sm leading-5 text-stone-600">
          {resultCountText}
        </p>
      )}
    </div>
  );
}
