import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { rememberFocusReturn } from '../a11y/focusReturn';
import { useAppState } from '../app/AppStateProvider';
import { createBrowserPaidAtIso, createBrowserReceiptId } from '../app/receiptFactory';
import { BudgetTracker } from '../components/BudgetTracker';
import { Button } from '../components/Button';
import { NoticeBanner } from '../components/NoticeBanner';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { StickyActionBar } from '../components/StickyActionBar';
import { ADDRESSES } from '../data/addresses';
import { RESTAURANTS } from '../data/restaurants';
import { evaluateBudget } from '../lib/budget';
import { resolveCart } from '../lib/cart';
import { formatRupiah, formatSignedRupiah } from '../lib/formatRupiah';
import { calculateOrder } from '../lib/pricing';

export function CheckoutPage(): JSX.Element {
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();
  const [itemsExpanded, setItemsExpanded] = useState(false);
  const [addressAnnouncement, setAddressAnnouncement] = useState('');
  const prevAddressRef = useRef(state.addressId);
  const receiptIdRef = useRef<string>(createBrowserReceiptId());
  const isSubmittingRef = useRef<boolean>(false);

  useEffect(() => {
    if (prevAddressRef.current !== state.addressId) {
      if (state.pendingPriceChange === null && state.lastPriceChange === null) {
        setAddressAnnouncement('Alamat pengiriman diperbarui.');
      }
      prevAddressRef.current = state.addressId;
    }
  }, [state.addressId, state.pendingPriceChange, state.lastPriceChange]);

  if (state.cart.lines.length === 0 || state.cart.restaurantId === null) {
    return <Navigate to="/keranjang" replace />;
  }

  const input = resolveCart(state.cart, state.addressId);
  if (input === null) {
    return <Navigate to="/keranjang" replace />;
  }

  const restaurant = RESTAURANTS[state.cart.restaurantId];
  if (restaurant === undefined) {
    return <Navigate to="/keranjang" replace />;
  }

  const breakdown = calculateOrder(input);
  const currentAddress = ADDRESSES[state.addressId] ?? ADDRESSES['ADDR-01'];
  const isPriceChangeNoticeOpen = state.overlay.kind === 'PRICE_CHANGE_NOTICE';
  const evaluation = evaluateBudget(state.budget, state.spentToday, breakdown.total);

  const handleOpenAddressPicker = (event: React.MouseEvent<HTMLButtonElement>) => {
    rememberFocusReturn(event.currentTarget);
    dispatch({ type: 'OVERLAY_OPEN', overlay: { kind: 'ADDRESS_PICKER' } });
  };

  const handlePay = () => {
    if (isSubmittingRef.current || isPriceChangeNoticeOpen) return;
    const evaluation = evaluateBudget(state.budget, state.spentToday, breakdown.total);
    const isExceeded =
      state.budget !== null && evaluation !== null && evaluation.projection > state.budget;

    if (isExceeded) {
      const payButton = document.querySelector('[data-focus-key="pay"]');
      if (payButton instanceof HTMLElement) {
        rememberFocusReturn(payButton);
      }
      dispatch({
        type: 'PAY_REQUESTED',
        expectedTotal: breakdown.total,
        receiptId: receiptIdRef.current,
        paidAtIso: createBrowserPaidAtIso(),
      });
      return;
    }

    isSubmittingRef.current = true;
    dispatch({
      type: 'PAY_REQUESTED',
      expectedTotal: breakdown.total,
      receiptId: receiptIdRef.current,
      paidAtIso: createBrowserPaidAtIso(),
    });
    navigate('/struk');
  };

  return (
    <div className="pb-24">
      <div id="address-live-status" role="status" aria-live="polite" className="sr-only">
        {addressAnnouncement}
      </div>

      <div className="space-y-4">
        <section
          aria-labelledby="checkout-address-title"
          className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="checkout-address-title" className="text-base font-semibold text-stone-900">
              Alamat Pengiriman
            </h2>
            <Button
              variant="secondary"
              focusKey="change-address"
              onClick={handleOpenAddressPicker}
            >
              Ubah alamat
            </Button>
          </div>

          <div className="mt-3 flex items-start gap-2 text-stone-700">
            <MapPin className="h-5 w-5 shrink-0 text-orange-700" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="min-w-0 break-words font-medium text-stone-900">
                {currentAddress.label}
              </p>
              {currentAddress.deliveryFeeDelta !== 0 && (
                <p className="mt-0.5 text-xs text-stone-600">
                  Selisih ongkir: {formatSignedRupiah(currentAddress.deliveryFeeDelta)}
                </p>
              )}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="checkout-order-title"
          className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="checkout-order-title" className="text-base font-semibold text-stone-900">
              Pesanan · {restaurant.name}
            </h2>
            <Link
              to="/keranjang"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-stone-600 underline hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
            >
              Ubah di Keranjang
            </Link>
          </div>

          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              aria-expanded={itemsExpanded}
              onClick={() => setItemsExpanded((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-orange-700 hover:text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
            >
              <span>{itemsExpanded ? 'Sembunyikan item' : `Lihat item (${breakdown.itemCount})`}</span>
              {itemsExpanded ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {itemsExpanded && (
            <ul className="mt-2 divide-y divide-stone-100 rounded-lg border border-stone-100 bg-stone-50/50 p-3">
              {input.lines.map((line) => {
                const netPrice = line.item.listPrice - line.item.discount;
                const lineSubtotal = netPrice * line.qty;
                return (
                  <li
                    key={line.item.id}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <span className="min-w-0 break-words font-medium text-stone-900">
                      {line.item.name} × {line.qty}
                    </span>
                    <span className="whitespace-nowrap tabular-nums text-stone-900">
                      {formatRupiah(lineSubtotal)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <PriceBreakdown breakdown={breakdown} readOnly={true} zeroDeltaMarker="checkout" />

        {state.lastPriceChange !== null && (
          <NoticeBanner variant="info">
            {'Total berubah dari ' +
              formatRupiah(state.lastPriceChange.previousTotal) +
              ' menjadi ' +
              formatRupiah(state.lastPriceChange.nextTotal) +
              ' karena ' +
              state.lastPriceChange.causeText +
              '.'}
          </NoticeBanner>
        )}

        <BudgetTracker
          budget={state.budget}
          spentToday={state.spentToday}
          orderValue={breakdown.total}
          evaluation={evaluation}
          onOpenBudget={() => {
            dispatch({ type: 'OVERLAY_OPEN', overlay: { kind: 'BUDGET_SETTINGS' } });
          }}
        />

        <p className="text-center text-xs leading-4 text-stone-500">
          Pembayaran simulasi, tanpa transaksi nyata.
        </p>
      </div>

      <StickyActionBar
        variant="action-button"
        buttonLabel={'Bayar ' + formatRupiah(breakdown.total)}
        focusKey="pay"
        disabled={isPriceChangeNoticeOpen}
        ariaDisabled={isPriceChangeNoticeOpen}
        onAction={handlePay}
      />
    </div>
  );
}
