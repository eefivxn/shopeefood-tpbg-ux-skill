import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { ADDRESS_LIST } from '../data/addresses';
import { cx } from '../design/cx';
import { formatRupiah, formatSignedRupiah } from '../lib/formatRupiah';
import type { AddressId } from '../types/domain';
import { Button } from './Button';
import { Modal } from './Modal';

export interface AddressPickerModalProps {
  readonly isOpen: boolean;
  readonly currentAddressId: AddressId;
  readonly onSelect: (id: AddressId) => void;
  readonly onDismiss: () => void;
}

export function AddressPickerModal({
  isOpen,
  currentAddressId,
  onSelect,
  onDismiss,
}: AddressPickerModalProps): JSX.Element | null {
  const [selectedId, setSelectedId] = useState<AddressId>(currentAddressId);

  useEffect(() => {
    setSelectedId(currentAddressId);
  }, [currentAddressId, isOpen]);

  if (!isOpen) return null;

  return (
    <Modal
      variant="sheet"
      title="Pilih alamat pengiriman"
      isOpen={isOpen}
      onDismiss={onDismiss}
      initialFocusSelector="[data-initial-focus]"
    >
      <div className="space-y-2">
        {ADDRESS_LIST.map((address) => {
          const isSelected = selectedId === address.id;
          const deltaText = `Selisih ongkir: ${formatSignedRupiah(address.deliveryFeeDelta)}`;
          const caption =
            address.deliveryFeeDelta === 0
              ? 'Ongkir sama'
              : address.deliveryFeeDelta > 0
              ? `Ongkir lebih mahal ${formatRupiah(address.deliveryFeeDelta)}`
              : `Ongkir lebih hemat ${formatRupiah(Math.abs(address.deliveryFeeDelta))}`;

          return (
            <div
              key={address.id}
              className={cx([
                'flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors',
                isSelected
                  ? 'border-orange-700 bg-orange-50/50'
                  : 'border-stone-200 bg-white hover:border-stone-300',
              ])}
              onClick={() => setSelectedId(address.id)}
            >
              <input
                type="radio"
                id={`address-${address.id}`}
                name="address-picker"
                value={address.id}
                checked={isSelected}
                onChange={() => setSelectedId(address.id)}
                data-initial-focus={address.id === currentAddressId ? 'true' : undefined}
                className="mt-1 h-4 w-4 text-orange-700 focus:ring-orange-700"
              />
              <label htmlFor={`address-${address.id}`} className="min-w-0 flex-1 cursor-pointer">
                <div className="flex items-center gap-1.5 font-medium text-stone-900">
                  <MapPin className="h-4 w-4 shrink-0 text-orange-700" aria-hidden="true" />
                  <span className="min-w-0 break-words">{address.label}</span>
                </div>
                <div className="mt-1 flex items-baseline gap-1.5 text-sm text-stone-700">
                  <span className="whitespace-nowrap tabular-nums">{deltaText}</span>
                  <span>·</span>
                  <span>{caption}</span>
                </div>
              </label>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-sm leading-5 text-stone-600">
        Selisih ongkir dihitung dari ongkir dasar restoran. Total akhir dihitung ulang.
      </p>

      <div className="mt-4">
        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={() => {
            onSelect(selectedId);
          }}
        >
          Pakai alamat ini
        </Button>
      </div>
    </Modal>
  );
}
