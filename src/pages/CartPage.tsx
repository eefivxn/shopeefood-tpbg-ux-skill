import { Link, useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { RESTAURANTS } from '../data/restaurants';
import { VOUCHERS } from '../data/vouchers';
import { useAppState } from '../app/AppStateProvider';
import { BudgetTracker } from '../components/BudgetTracker';
import { Button } from '../components/Button';
import { CartLineRow } from '../components/CartLineRow';
import { EmptyState } from '../components/EmptyState';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { StickyActionBar } from '../components/StickyActionBar';
import { VoucherSlot } from '../components/VoucherSlot';
import { selectCartView } from '../state/reducer';
import type { RestaurantId } from '../types/domain';

export function CartPage(): JSX.Element {
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();

  const cartView = selectCartView(state);
  const isCartEmpty = state.cart.lines.length === 0 || cartView.input === null || cartView.breakdown === null;

  if (isCartEmpty) {
    return (
      <div className="space-y-4 pb-24">
        <h1 className="sr-only">Keranjang</h1>
        <EmptyState
          variant="cart"
          actions={
            <Link to="/">
              <Button variant="primary" size="lg">
                Lihat restoran
              </Button>
            </Link>
          }
        />
        <StickyActionBar
          variant="action-button"
          buttonLabel="Lanjut ke Checkout"
          disabled={true}
          ariaDisabled={true}
          onAction={() => {}}
        />
      </div>
    );
  }

  const restaurant = RESTAURANTS[state.cart.restaurantId as RestaurantId];
  const breakdown = cartView.breakdown;
  const foodVoucher = state.cart.foodVoucherId !== null ? VOUCHERS[state.cart.foodVoucherId] : null;
  const deliveryVoucher =
    state.cart.deliveryVoucherId !== null ? VOUCHERS[state.cart.deliveryVoucherId] : null;

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div>
          <h1 className="text-xl font-bold leading-7 text-stone-900 md:text-2xl">Keranjang</h1>
          <p className="text-sm font-medium text-stone-600">
            Keranjang · {restaurant !== undefined ? restaurant.name : ''}
          </p>
        </div>
        <Button
          variant="ghost-danger"
          size="md"
          onClick={() => {
            dispatch({ type: 'CART_CLEAR' });
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" /> Kosongkan
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-7">
          <section aria-labelledby="cart-items-title" className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <h2 id="cart-items-title" className="sr-only">
              Daftar Menu di Keranjang
            </h2>
            <ul className="divide-y divide-stone-200">
              {cartView.input.lines.map(({ item, qty }) => (
                <CartLineRow
                  key={item.id}
                  item={item}
                  qty={qty}
                  onIncrement={() => {
                    dispatch({ type: 'LINE_INCREMENT', menuItemId: item.id });
                  }}
                  onDecrement={() => {
                    dispatch({ type: 'LINE_DECREMENT', menuItemId: item.id });
                  }}
                  onRemove={() => {
                    dispatch({ type: 'LINE_REMOVE', menuItemId: item.id });
                  }}
                />
              ))}
            </ul>
          </section>

          <VoucherSlot
            foodVoucher={foodVoucher}
            foodDiscount={breakdown.foodDiscount}
            deliveryVoucher={deliveryVoucher}
            deliveryDiscount={breakdown.deliveryDiscount}
            inlineNotice={state.inlineNotice}
            onOpenPanel={(slot) => {
              dispatch({ type: 'OVERLAY_OPEN', overlay: { kind: 'VOUCHER_PANEL', slot } });
            }}
            onRemove={(slot) => {
              dispatch({ type: 'VOUCHER_REMOVE', slot });
            }}
            onDismissNotice={() => {
              dispatch({ type: 'NOTICE_DISMISS' });
            }}
          />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <PriceBreakdown
            breakdown={breakdown}
            onOpenInfoSheet={() => {
              dispatch({ type: 'OVERLAY_OPEN', overlay: { kind: 'INFO_SHEET' } });
            }}
          />

          <BudgetTracker
            budget={state.budget}
            spentToday={state.spentToday}
            orderValue={breakdown.total}
            evaluation={cartView.budgetEvaluation}
            onOpenBudget={() => {
              dispatch({ type: 'OVERLAY_OPEN', overlay: { kind: 'BUDGET_SETTINGS' } });
            }}
          />
        </div>
      </div>

      <StickyActionBar
        variant="action-button"
        buttonLabel="Lanjut ke Checkout"
        onAction={() => {
          navigate('/checkout');
        }}
      />
    </div>
  );
}
