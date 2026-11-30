import { useEffect, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { BUDGET_ERROR_MESSAGES, validateBudgetInput } from '../lib/budget';
import { formatRupiah } from '../lib/formatRupiah';
import type { Rupiah } from '../types/domain';
import { Button } from './Button';
import { Modal } from './Modal';

export interface BudgetSettingsModalProps {
  readonly isOpen: boolean;
  readonly currentBudget: Rupiah | null;
  readonly spentToday: Rupiah;
  readonly onSave: (budget: Rupiah) => void;
  readonly onDismiss: () => void;
}

export function BudgetSettingsModal({
  isOpen,
  currentBudget,
  spentToday,
  onSave,
  onDismiss,
}: BudgetSettingsModalProps): JSX.Element | null {
  const [inputValue, setInputValue] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setInputValue(currentBudget !== null ? String(currentBudget) : '');
      setErrorMessage(null);
    }
  }, [isOpen, currentBudget]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateBudgetInput(inputValue);
    if (!result.ok) {
      setErrorMessage(BUDGET_ERROR_MESSAGES[result.error]);
      return;
    }
    setErrorMessage(null);
    onSave(result.value);
  };

  return (
    <Modal
      isOpen={isOpen}
      onDismiss={onDismiss}
      title="Budget makan harian"
      variant="sheet"
      initialFocusSelector="[data-initial-focus]"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <dl className="space-y-1 text-sm leading-5">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-stone-600">Budget saat ini:</dt>
            <dd className="font-semibold tabular-nums text-stone-900">
              {currentBudget !== null ? formatRupiah(currentBudget) : 'Belum diatur'}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-stone-600">Pengeluaran hari ini:</dt>
            <dd className="font-semibold tabular-nums text-stone-900">
              {formatRupiah(spentToday)}
            </dd>
          </div>
        </dl>

        <div>
          <label htmlFor="budget-input" className="block text-sm font-medium text-stone-900">
            Target budget harian baru
          </label>
          <div className="relative mt-1">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-stone-500"
            >
              Rp
            </span>
            <input
              id="budget-input"
              type="text"
              inputMode="numeric"
              data-initial-focus="true"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              aria-invalid={errorMessage !== null}
              aria-describedby={errorMessage !== null ? 'budget-error budget-helper' : 'budget-helper'}
              className="min-h-[44px] w-full rounded-lg border border-stone-500 bg-white pl-10 pr-3 text-base text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
            />
          </div>
          <p id="budget-helper" className="mt-1 text-xs leading-4 text-stone-600">
            Bilangan bulat, Rp10.000 sampai Rp500.000
          </p>
          {errorMessage !== null && (
            <p
              id="budget-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-rose-800"
            >
              <CircleAlert className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
              {errorMessage}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" size="lg" className="w-full sm:w-auto" onClick={onDismiss}>
            Batal
          </Button>
          <Button variant="primary" size="lg" type="submit" className="w-full sm:w-auto">
            Simpan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
