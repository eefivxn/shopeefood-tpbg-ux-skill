import { VOUCHER_LIST } from '../data/vouchers';
import { calculateOrder, evaluateVoucher } from '../lib/pricing';
import { resolveCart } from '../lib/cart';
import type { AddressId, RestaurantId, VoucherId, VoucherSlot } from '../types/domain';
import type { CartState } from '../types/state';
import type { VoucherItemWithEval } from './VoucherPanel';
import { VoucherPanel } from './VoucherPanel';
import { Modal } from './Modal';

export interface VoucherPanelModalProps {
  readonly isOpen: boolean;
  readonly slot: VoucherSlot;
  readonly cart: CartState;
  readonly addressId: AddressId;
  readonly onApply: (voucherId: VoucherId) => void;
  readonly onDismiss: () => void;
}

export function VoucherPanelModal({
  isOpen,
  slot,
  cart,
  addressId,
  onApply,
  onDismiss,
}: VoucherPanelModalProps): JSX.Element | null {
  if (!isOpen || cart.restaurantId === null) return null;

  const title = slot === 'FOOD' ? 'Pilih voucher makanan' : 'Pilih voucher ongkir';
  const restaurantId = cart.restaurantId as RestaurantId;

  const candidateVouchers = VOUCHER_LIST.filter((v) => {
    if (v.slot !== slot) return false;
    if (v.id === 'V-F03' && restaurantId !== 'R-05') return false;
    return true;
  });

  const cartInput = resolveCart(cart, addressId);
  const currentSubtotal = cartInput !== null ? calculateOrder(cartInput).subtotal : 0;

  const items: VoucherItemWithEval[] = candidateVouchers.map((v) => ({
    voucher: v,
    evaluation: evaluateVoucher(v, { restaurantId, subtotal: currentSubtotal }),
  }));

  const currentlyAppliedId = slot === 'FOOD' ? cart.foodVoucherId : cart.deliveryVoucherId;

  const defaultPreviewVoucherId =
    currentlyAppliedId ?? (items.find((i) => i.evaluation.eligible)?.voucher.id ?? null);

  let previewTotal = 0;
  if (cartInput !== null) {
    const previewCart: CartState = {
      ...cart,
      foodVoucherId: slot === 'FOOD' ? defaultPreviewVoucherId : cart.foodVoucherId,
      deliveryVoucherId: slot === 'DELIVERY' ? defaultPreviewVoucherId : cart.deliveryVoucherId,
    };
    const resolvedPreview = resolveCart(previewCart, addressId);
    previewTotal = resolvedPreview !== null ? calculateOrder(resolvedPreview).total : 0;
  }

  return (
    <Modal
      isOpen={isOpen}
      onDismiss={onDismiss}
      title={title}
      variant="sheet"
      initialFocusSelector='input[type="radio"]:checked, h2'
    >
      <VoucherPanel
        slot={slot}
        restaurantId={restaurantId}
        items={items}
        currentlyAppliedId={currentlyAppliedId}
        previewTotal={previewTotal}
        onApply={(voucherId) => {
          onApply(voucherId);
        }}
      />
    </Modal>
  );
}
