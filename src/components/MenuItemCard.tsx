import { Plus } from 'lucide-react';
import { MENU_ITEM_EMOJI, RESTAURANT_ARTWORK } from '../data/artwork';
import { cx } from '../design/cx';
import { formatRupiah } from '../lib/formatRupiah';
import type { MenuItem, Restaurant, Rupiah } from '../types/domain';
import { Button } from './Button';
import { PriceNote } from './PriceNote';
import { QuantityStepper } from './QuantityStepper';
import { Thumbnail } from './Thumbnail';

export interface MenuItemCardProps {
  readonly item: MenuItem;
  readonly restaurant: Restaurant;
  readonly estimate: Rupiah;
  readonly qty: number;
  readonly onAdd: () => void;
  readonly onIncrement: () => void;
  readonly onDecrement: () => void;
  readonly onOpenInfoSheet?: () => void;
}

export function MenuItemCard({
  item,
  restaurant,
  estimate,
  qty,
  onAdd,
  onIncrement,
  onDecrement,
  onOpenInfoSheet,
}: MenuItemCardProps): JSX.Element {
  const emoji = MENU_ITEM_EMOJI[item.id];
  const gradient = RESTAURANT_ARTWORK[item.restaurantId].gradient;
  const netPrice = item.listPrice - item.discount;
  const hasDiscount = item.discount > 0;

  return (
    <article className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <Thumbnail emoji={emoji} gradient={gradient} variant="menu" />
      <div className="space-y-2 p-3">
        <h3 className="break-words text-base font-semibold leading-6 text-stone-900">{item.name}</h3>
        {item.description !== null && item.description.length > 0 && (
          <p className="line-clamp-2 text-sm leading-5 text-stone-600">{item.description}</p>
        )}

        <p className="flex flex-wrap items-baseline gap-x-2">
          {hasDiscount && (
            <span className="whitespace-nowrap text-sm tabular-nums text-stone-600 line-through">
              <span className="sr-only">Harga asli </span>
              {formatRupiah(item.listPrice)}
            </span>
          )}
          <span className="whitespace-nowrap text-base font-semibold tabular-nums text-stone-900">
            {formatRupiah(netPrice)}
          </span>
        </p>

        <div>
          <span
            className={cx([
              'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium',
              item.taxStatus === 'NOT_INCLUDED'
                ? 'border-orange-200 bg-orange-50 text-orange-800'
                : 'border-stone-300 bg-stone-100 text-stone-800',
            ])}
          >
            {item.taxStatus === 'NOT_INCLUDED' ? 'Belum termasuk pajak' : 'Sudah termasuk pajak'}
          </span>
        </div>

        <PriceNote
          taxStatus={item.taxStatus}
          packagingFeePerItem={restaurant.packagingFeePerItem}
          estimate={estimate}
          focusKey={'price-note:' + item.id}
          onOpenInfoSheet={onOpenInfoSheet}
        />

        <div className="pt-1">
          {qty === 0 ? (
            <Button
              variant="secondary"
              className="w-full"
              focusKey={'add-item:' + item.id}
              onClick={onAdd}
            >
              <Plus className="h-5 w-5" aria-hidden="true" /> Tambah
            </Button>
          ) : (
            <QuantityStepper
              menuItemId={item.id}
              itemName={item.name}
              qty={qty}
              onIncrement={onIncrement}
              onDecrement={onDecrement}
              className="w-full justify-between"
            />
          )}
        </div>
      </div>
    </article>
  );
}
