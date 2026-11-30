import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { rememberFocusReturn } from '../a11y/focusReturn';
import { RESTAURANT_ARTWORK } from '../data/artwork';
import { MENU_ITEMS, MENU_ITEM_LIST } from '../data/menuItems';
import { RESTAURANTS } from '../data/restaurants';
import { useAppState } from '../app/AppStateProvider';
import { BudgetBadge } from '../components/BudgetBadge';
import { MenuItemCard } from '../components/MenuItemCard';
import { StickyActionBar } from '../components/StickyActionBar';
import { Thumbnail } from '../components/Thumbnail';
import { evaluateBudget } from '../lib/budget';
import { formatRupiah } from '../lib/formatRupiah';
import { estimateMenuItemAllIn, estimateRestaurantAllIn } from '../lib/pricing';
import { selectCartView } from '../state/reducer';
import type { RestaurantId } from '../types/domain';

export function RestaurantPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();

  if (id === undefined || RESTAURANTS[id as RestaurantId] === undefined) {
    return <Navigate to="/" replace />;
  }

  const restaurant = RESTAURANTS[id as RestaurantId];
  const art = RESTAURANT_ARTWORK[restaurant.id];

  const featuredItem = MENU_ITEMS[restaurant.signatureMenuItemId];
  const signatureEstimate = estimateRestaurantAllIn(restaurant, featuredItem);
  const budgetEvaluation = evaluateBudget(state.budget, state.spentToday, signatureEstimate);

  const menuItems = MENU_ITEM_LIST.filter((item) => item.restaurantId === restaurant.id);
  const isCartFromThisRestaurant = state.cart.restaurantId === restaurant.id && state.cart.lines.length > 0;

  const cartView = selectCartView(state);
  const cartItemCount = cartView.breakdown !== null ? cartView.breakdown.itemCount : 0;
  const cartSubtotal = cartView.breakdown !== null ? cartView.breakdown.subtotal : 0;

  return (
    <div className="space-y-4 pb-20">
      <div>
        <Link
          to="/"
          className="mb-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-stone-700 hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke Restoran
        </Link>
        <Thumbnail emoji={art.emoji} gradient={art.gradient} variant="cover" />
      </div>

      <div className="space-y-1 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-bold leading-7 text-stone-900 md:text-2xl">{restaurant.name}</h1>
          {budgetEvaluation !== null && <BudgetBadge status={budgetEvaluation.status} size="md" />}
        </div>

        <p className="text-sm leading-5 text-stone-600">
          {restaurant.category} · {restaurant.distanceLabel}
        </p>

        <p className="text-sm leading-5 text-stone-600">
          Ongkir <span className="tabular-nums">{formatRupiah(restaurant.baseDeliveryFee)}</span> ·
          Layanan <span className="tabular-nums">{formatRupiah(restaurant.serviceFee)}</span> ·
          Kemasan{' '}
          <span className="tabular-nums">{formatRupiah(restaurant.packagingFeePerItem)}</span>
          /item
        </p>

        <div className="pt-2">
          <button
            type="button"
            data-focus-key="restaurant-info-sheet-trigger"
            onClick={(e) => {
              rememberFocusReturn(e.currentTarget);
              dispatch({ type: 'OVERLAY_OPEN', overlay: { kind: 'INFO_SHEET' } });
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-orange-700 underline underline-offset-2 hover:text-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
          >
            <Info className="h-4 w-4" aria-hidden="true" /> Apa saja biaya ini?
          </button>
        </div>
      </div>

      <section aria-labelledby="menu-title">
        <h2 id="menu-title" className="mb-3 text-lg font-semibold leading-7 text-stone-900">
          Daftar Menu
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {menuItems.map((item) => {
            const line = state.cart.lines.find((l) => l.menuItemId === item.id);
            const qty = line !== undefined ? line.qty : 0;
            const estimate = estimateMenuItemAllIn(restaurant, item);

            return (
              <MenuItemCard
                key={item.id}
                item={item}
                restaurant={restaurant}
                estimate={estimate}
                qty={qty}
                onAdd={() => {
                  dispatch({ type: 'ADD_ITEM_REQUESTED', menuItemId: item.id });
                }}
                onIncrement={() => {
                  dispatch({ type: 'LINE_INCREMENT', menuItemId: item.id });
                }}
                onDecrement={() => {
                  dispatch({ type: 'LINE_DECREMENT', menuItemId: item.id });
                }}
                onOpenInfoSheet={() => {
                  dispatch({ type: 'OVERLAY_OPEN', overlay: { kind: 'INFO_SHEET' } });
                }}
              />
            );
          })}
        </div>
      </section>

      {isCartFromThisRestaurant && (
        <StickyActionBar
          variant="cart-summary"
          itemCount={cartItemCount}
          subtotal={cartSubtotal}
          onAction={() => navigate('/keranjang')}
        />
      )}
    </div>
  );
}
