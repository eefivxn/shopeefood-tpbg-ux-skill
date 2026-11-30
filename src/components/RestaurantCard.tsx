import { Link } from 'react-router-dom';
import { RESTAURANT_ARTWORK } from '../data/artwork';
import { formatRupiah } from '../lib/formatRupiah';
import type { BudgetStatus, Restaurant, Rupiah } from '../types/domain';
import { BudgetBadge } from './BudgetBadge';
import { Thumbnail } from './Thumbnail';

export interface RestaurantCardProps {
  readonly restaurant: Restaurant;
  readonly estimate: Rupiah;
  readonly status: BudgetStatus | null;
}

export function RestaurantCard({ restaurant, estimate, status }: RestaurantCardProps): JSX.Element {
  const art = RESTAURANT_ARTWORK[restaurant.id];

  return (
    <Link
      to={'/restoran/' + restaurant.id}
      className="flex min-h-[44px] gap-3 rounded-xl border border-stone-200 bg-white p-3 shadow-sm transition-shadow hover:border-stone-300 hover:shadow-md active:bg-stone-50 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 focus-visible:ring-offset-2"
    >
      <Thumbnail emoji={art.emoji} gradient={art.gradient} variant="card" />
      <div className="min-w-0 flex-1">
        <h3 className="break-words text-base font-semibold leading-6 text-stone-900">{restaurant.name}</h3>
        <p className="text-sm leading-5 text-stone-600">
          {restaurant.category} · {restaurant.distanceLabel}
        </p>
        <p className="mt-1 text-sm leading-5 text-stone-600">
          <span className="font-semibold text-stone-900">
            Est. <span className="whitespace-nowrap tabular-nums">{formatRupiah(estimate)}</span>
          </span>
          , sudah termasuk ongkir dan biaya
        </p>
        {status !== null && (
          <div className="mt-2">
            <BudgetBadge status={status} />
          </div>
        )}
      </div>
    </Link>
  );
}
