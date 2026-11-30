import { Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useAppState } from '../app/AppStateProvider';
import { Button } from '../components/Button';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { formatRupiah } from '../lib/formatRupiah';

export function ReceiptPage(): JSX.Element {
  const { state } = useAppState();
  const navigate = useNavigate();

  if (state.lastReceipt === null) {
    return <Navigate to="/" replace />;
  }

  const receipt = state.lastReceipt;

  return (
    <div className="mx-auto max-w-lg space-y-4 pb-12">
      <section
        aria-labelledby="struk-header-title"
        className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-center text-emerald-900 shadow-sm"
      >
        <div className="flex justify-center">
          <CheckCircle2 className="h-10 w-10 text-emerald-700" aria-hidden="true" />
        </div>
        <h1 id="struk-header-title" className="mt-2 text-lg font-bold leading-7 text-emerald-900 md:text-xl">
          Pembayaran berhasil (simulasi)
        </h1>
        <p className="mt-0.5 text-sm text-emerald-800">
          Tidak ada transaksi nyata.
        </p>
      </section>

      <section
        aria-labelledby="struk-dest-title"
        className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
      >
        <h2 id="struk-dest-title" className="text-sm font-semibold text-stone-900">
          Tujuan Pengiriman
        </h2>
        <p className="mt-1 text-sm font-medium text-stone-900">
          {receipt.restaurantName}
        </p>
        <p className="text-xs text-stone-600">
          {receipt.addressLabel}
        </p>
      </section>

      <section
        aria-labelledby="struk-items-title"
        className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
      >
        <h2 id="struk-items-title" className="text-base font-semibold leading-6 text-stone-900">
          Item Pesanan
        </h2>
        <ul className="mt-2 divide-y divide-stone-100">
          {receipt.lines.map((line) => (
            <li key={line.menuItemId} className="flex items-center justify-between py-2 text-sm">
              <span className="min-w-0 break-words font-medium text-stone-900">
                {line.name} × {line.qty}
              </span>
              <span className="whitespace-nowrap tabular-nums text-stone-900">
                {formatRupiah(line.lineSubtotal)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <PriceBreakdown breakdown={receipt.breakdown} readOnly={true} zeroDeltaMarker="receipt" />

      {receipt.budgetSnapshot.budget !== null && (
        <section
          aria-labelledby="struk-budget-title"
          className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
        >
          <h2 id="struk-budget-title" className="text-base font-semibold leading-6 text-stone-900">
            Budget
          </h2>
          <dl className="mt-2 space-y-1.5 text-sm leading-5">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="min-w-0 text-stone-600">Budget harian</dt>
              <dd className="whitespace-nowrap tabular-nums text-stone-900">
                {formatRupiah(receipt.budgetSnapshot.budget)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="min-w-0 text-stone-600">Pengeluaran hari ini (diperbarui)</dt>
              <dd className="whitespace-nowrap tabular-nums text-stone-900">
                {formatRupiah(receipt.budgetSnapshot.spentAfter)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-stone-200 pt-1.5">
              <dt className="min-w-0 font-medium text-stone-700">Sisa budget</dt>
              <dd className="whitespace-nowrap font-semibold tabular-nums text-stone-900">
                {formatRupiah(receipt.budgetSnapshot.remainingBudget ?? 0)}
              </dd>
            </div>
          </dl>

          {receipt.budgetSnapshot.exceededBy > 0 && (
            <p className="mt-3 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-800">
              {'Pesanan ini melebihi budget ' +
                formatRupiah(receipt.budgetSnapshot.exceededBy) +
                '.'}
            </p>
          )}
        </section>
      )}

      <div className="pt-2">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={() => {
            navigate('/', { replace: true });
          }}
        >
          Kembali ke Home
        </Button>
      </div>
    </div>
  );
}
