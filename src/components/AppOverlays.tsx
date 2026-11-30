import { useNavigate } from 'react-router-dom';
import { useAppState } from '../app/AppStateProvider';
import { createBrowserPaidAtIso, createBrowserReceiptId } from '../app/receiptFactory';
import { RESTAURANTS } from '../data/restaurants';
import { AddressPickerModal } from './AddressPickerModal';
import { BudgetExceededModal } from './BudgetExceededModal';
import { BudgetSettingsModal } from './BudgetSettingsModal';
import { ConfirmDialog } from './ConfirmDialog';
import { InfoSheetModal } from './InfoSheetModal';
import { PriceChangeNoticeModal } from './PriceChangeNoticeModal';
import { VoucherPanelModal } from './VoucherPanelModal';

export function AppOverlays(): JSX.Element {
  const { state, dispatch } = useAppState();
  const navigate = useNavigate();
  const overlay = state.overlay;

  const handleDismiss = () => {
    dispatch({ type: 'OVERLAY_DISMISS' });
  };

  const pendingAddItem = state.pendingAddItem;
  const fromRestaurantName =
    pendingAddItem !== null && RESTAURANTS[pendingAddItem.fromRestaurantId] !== undefined
      ? RESTAURANTS[pendingAddItem.fromRestaurantId].name
      : '';
  const toRestaurantName =
    pendingAddItem !== null && RESTAURANTS[pendingAddItem.restaurantId] !== undefined
      ? RESTAURANTS[pendingAddItem.restaurantId].name
      : '';

  return (
    <>
      <BudgetSettingsModal
        isOpen={overlay.kind === 'BUDGET_SETTINGS'}
        currentBudget={state.budget}
        spentToday={state.spentToday}
        onSave={(budget) => {
          dispatch({ type: 'BUDGET_SAVE', budget });
        }}
        onDismiss={handleDismiss}
      />

      <InfoSheetModal
        isOpen={overlay.kind === 'INFO_SHEET'}
        onDismiss={handleDismiss}
      />

      {overlay.kind === 'VOUCHER_PANEL' && (
        <VoucherPanelModal
          isOpen={true}
          slot={overlay.slot}
          cart={state.cart}
          addressId={state.addressId}
          onApply={(voucherId) => {
            dispatch({ type: 'VOUCHER_APPLY', voucherId });
          }}
          onDismiss={handleDismiss}
        />
      )}

      {overlay.kind === 'CONFIRM_REPLACE_CART' && pendingAddItem !== null && (
        <ConfirmDialog
          isOpen={true}
          title="Ganti keranjang?"
          message={
            'Keranjangmu berisi item dari ' +
            fromRestaurantName +
            '. Menambah item dari ' +
            toRestaurantName +
            ' akan mengosongkan keranjang yang lama.'
          }
          confirmLabel="Ganti keranjang"
          cancelLabel="Tetap di keranjang lama"
          onConfirm={() => {
            dispatch({ type: 'ADD_ITEM_CONFIRM_REPLACE' });
          }}
          onCancel={() => {
            dispatch({ type: 'ADD_ITEM_CANCEL_REPLACE' });
          }}
        />
      )}

      {overlay.kind === 'CONFIRM_RESET' && (
        <ConfirmDialog
          isOpen={true}
          title="Reset data demo?"
          message="Kembalikan data demo ke awal? Budget, pengeluaran, alamat, dan keranjang akan direset."
          confirmLabel="Reset"
          cancelLabel="Batal"
          onConfirm={() => {
            dispatch({ type: 'RESET_CONFIRM' });
            navigate('/', { replace: true });
          }}
          onCancel={handleDismiss}
        />
      )}

      <AddressPickerModal
        isOpen={overlay.kind === 'ADDRESS_PICKER'}
        currentAddressId={state.addressId}
        onSelect={(addressId) => {
          dispatch({ type: 'ADDRESS_SELECT', addressId });
        }}
        onDismiss={handleDismiss}
      />

      {overlay.kind === 'PRICE_CHANGE_NOTICE' && state.pendingPriceChange !== null && (
        <PriceChangeNoticeModal
          isOpen={true}
          pending={state.pendingPriceChange}
          budget={state.budget}
          onAcknowledge={() => {
            dispatch({ type: 'PRICE_CHANGE_ACK' });
          }}
          onRevert={() => {
            dispatch({ type: 'PRICE_CHANGE_REVERT' });
          }}
        />
      )}

      {overlay.kind === 'BUDGET_EXCEEDED' && (
        <BudgetExceededModal
          isOpen={true}
          snapshot={overlay.snapshot}
          onContinue={() => {
            dispatch({
              type: 'EXCEEDED_CONTINUE',
              receiptId: createBrowserReceiptId(),
              paidAtIso: createBrowserPaidAtIso(),
            });
            navigate('/struk');
          }}
          onChangeOrder={() => {
            dispatch({ type: 'EXCEEDED_CHANGE_ORDER' });
            navigate('/keranjang');
          }}
          onShowAffordable={() => {
            dispatch({ type: 'EXCEEDED_SHOW_AFFORDABLE' });
            navigate('/');
          }}
          onDismiss={() => {
            dispatch({ type: 'EXCEEDED_DISMISS' });
          }}
        />
      )}
    </>
  );
}
