import { Trash2 } from 'lucide-react';
import { MENU_ITEM_EMOJI, RESTAURANT_ARTWORK } from '../data/artwork';
import { formatRupiah } from '../lib/formatRupiah';
import type { MenuItem } from '../types/domain';
import { Button } from './Button';
import { QuantityStepper } from './QuantityStepper';
import { Thumbnail } from './Thumbnail';

export interface CartLineRowProps {
  readonly item: MenuItem;
  readonly qty: number;
  readonly onIncrement: () => void;
  readonly onDecrement: () => void;
  readonly onRemove: () => void;
}

export function CartLineRow({
  item,
  qty,
  onIncrement,
  onDecrement,
  onRemove,
}: CartLineRowProps): JSX.Element {
  const emoji = MENU_ITEM_EMOJI[item.id];
  const gradient = RESTAURANT_ARTWORK[item.restaurantId].gradient;
  const netPrice = item.listPrice - item.discount;

  return (
    <li className="flex gap-3 border-b border-stone-200 py-3 last:border-b-0">
      <Thumbnail emoji={emoji} gradient={gradient} variant="line" />
      <div className="min-w-0 flex-1">
        <h3 className="break-words text-base font-semibold leading-6 text-stone-900">{item.name}</h3>
        <p className="text-sm leading-5 text-stone-600">
          <span className="whitespace-nowrap tabular-nums">{formatRupiah(netPrice)}</span> ·{' '}
          {item.taxStatus === 'NOT_INCLUDED' ? 'Belum termasuk pajak' : 'Sudah termasuk pajak'}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <QuantityStepper
            menuItemId={item.id}
            itemName={item.name}
            qty={qty}
            onIncrement={onIncrement}
            onDecrement={onDecrement}
          />
          <Button variant="ghost-danger" onClick={onRemove}>
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus
          </Button>
        </div>
      </div>
    </li>
  );
}
