import { describe, expect, it } from 'vitest';
import { appReducer, createInitialState, selectCartView } from '../reducer';

describe('appReducer Transitions T1..T6', () => {
  it('T1-A: adds item to empty cart with default address and null vouchers', () => {
    const s0 = createInitialState();
    const s1 = appReducer(s0, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });

    expect(s1.cart.restaurantId).toBe('R-01');
    expect(s1.cart.lines).toEqual([{ menuItemId: 'M-101', qty: 1 }]);
    expect(s1.cart.foodVoucherId).toBeNull();
    expect(s1.cart.deliveryVoucherId).toBeNull();
    expect(s1.addressId).toBe('ADDR-01');
  });

  it('T1-B: increments existing item or appends item from same restaurant', () => {
    let s = createInitialState();
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });
    expect(s.cart.lines).toEqual([{ menuItemId: 'M-101', qty: 2 }]);

    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-102' });
    expect(s.cart.lines).toEqual([
      { menuItemId: 'M-101', qty: 2 },
      { menuItemId: 'M-102', qty: 1 },
    ]);
  });

  it('T1-B3: clamps increment at 99', () => {
    let s = createInitialState();
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });
    s = {
      ...s,
      cart: { ...s.cart, lines: [{ menuItemId: 'M-101', qty: 99 }] },
    };
    const next = appReducer(s, { type: 'LINE_INCREMENT', menuItemId: 'M-101' });
    expect(next.cart.lines[0]?.qty).toBe(99);
  });

  it('T1-C: requires confirmation when adding item from different restaurant', () => {
    let s = createInitialState();
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-201' });

    expect(s.overlay.kind).toBe('CONFIRM_REPLACE_CART');
    expect(s.pendingAddItem).toEqual({
      menuItemId: 'M-201',
      restaurantId: 'R-02',
      fromRestaurantId: 'R-01',
    });
    expect(s.cart.restaurantId).toBe('R-01');

    const sCancel = appReducer(s, { type: 'ADD_ITEM_CANCEL_REPLACE' });
    expect(sCancel.overlay.kind).toBe('NONE');
    expect(sCancel.pendingAddItem).toBeNull();
    expect(sCancel.cart.restaurantId).toBe('R-01');

    const sConfirm = appReducer(s, { type: 'ADD_ITEM_CONFIRM_REPLACE' });
    expect(sConfirm.overlay.kind).toBe('NONE');
    expect(sConfirm.pendingAddItem).toBeNull();
    expect(sConfirm.cart.restaurantId).toBe('R-02');
    expect(sConfirm.cart.lines).toEqual([{ menuItemId: 'M-201', qty: 1 }]);
  });

  it('T1-D: decrements qty and resets cart when last item is removed', () => {
    let s = createInitialState();
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });
    expect(s.cart.lines[0]?.qty).toBe(2);

    s = appReducer(s, { type: 'LINE_DECREMENT', menuItemId: 'M-101' });
    expect(s.cart.lines[0]?.qty).toBe(1);

    s = appReducer(s, { type: 'LINE_DECREMENT', menuItemId: 'M-101' });
    expect(s.cart.restaurantId).toBeNull();
    expect(s.cart.lines).toHaveLength(0);
    expect(s.addressId).toBe('ADDR-01');
  });

  it('T2: evaluates, replaces and auto-removes vouchers', () => {
    let s = createInitialState();
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-201' });
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-202' });
    s = appReducer(s, { type: 'OVERLAY_OPEN', overlay: { kind: 'VOUCHER_PANEL', slot: 'FOOD' } });
    s = appReducer(s, { type: 'VOUCHER_APPLY', voucherId: 'V-F01' });

    expect(s.cart.foodVoucherId).toBe('V-F01');
    expect(s.overlay.kind).toBe('NONE');

    s = appReducer(s, { type: 'VOUCHER_APPLY', voucherId: 'V-F02' });
    expect(s.cart.foodVoucherId).toBe('V-F02');
    expect(s.inlineNotice?.kind).toBe('VOUCHER_REPLACED');
    expect(s.inlineNotice?.messages[0]).toBe('Hemat Makan diganti Diskon 20% Makan.');

    s = appReducer(s, { type: 'VOUCHER_APPLY', voucherId: 'V-D02' });
    expect(s.cart.deliveryVoucherId).toBe('V-D02');

    s = appReducer(s, { type: 'LINE_REMOVE', menuItemId: 'M-202' });
    expect(s.cart.foodVoucherId).toBeNull();
    expect(s.cart.deliveryVoucherId).toBe('V-D02');
    expect(s.inlineNotice?.kind).toBe('VOUCHER_REMOVED');
  });

  it('T3: handles address selection and F-09 zero-delta', () => {
    let s = createInitialState();
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });
    s = appReducer(s, { type: 'OVERLAY_OPEN', overlay: { kind: 'ADDRESS_PICKER' } });

    const sSame = appReducer(s, { type: 'ADDRESS_SELECT', addressId: 'ADDR-01' });
    expect(sSame.overlay.kind).toBe('NONE');
    expect(sSame.pendingPriceChange).toBeNull();

    const sDiff = appReducer(s, { type: 'ADDRESS_SELECT', addressId: 'ADDR-02' });
    expect(sDiff.overlay.kind).toBe('PRICE_CHANGE_NOTICE');
    expect(sDiff.pendingPriceChange).not.toBeNull();
    expect(sDiff.pendingPriceChange?.previousAddressId).toBe('ADDR-01');
    expect(sDiff.pendingPriceChange?.nextAddressId).toBe('ADDR-02');

    const sAck = appReducer(sDiff, { type: 'PRICE_CHANGE_ACK' });
    expect(sAck.overlay.kind).toBe('NONE');
    expect(sAck.pendingPriceChange).toBeNull();
    expect(sAck.lastPriceChange).not.toBeNull();
    expect(sAck.addressId).toBe('ADDR-02');

    let sRevert = appReducer(s, { type: 'ADDRESS_SELECT', addressId: 'ADDR-03' });
    sRevert = appReducer(sRevert, { type: 'PRICE_CHANGE_REVERT' });
    expect(sRevert.addressId).toBe('ADDR-01');
    expect(sRevert.pendingPriceChange).toBeNull();

    let sZero = createInitialState();
    sZero = appReducer(sZero, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-301' });
    sZero = appReducer(sZero, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-304' });
    sZero = appReducer(sZero, { type: 'VOUCHER_APPLY', voucherId: 'V-D01' });
    sZero = appReducer(sZero, { type: 'OVERLAY_OPEN', overlay: { kind: 'ADDRESS_PICKER' } });
    const sZeroAfter = appReducer(sZero, { type: 'ADDRESS_SELECT', addressId: 'ADDR-02' });
    expect(sZeroAfter.overlay.kind).toBe('NONE');
    expect(sZeroAfter.pendingPriceChange).toBeNull();
    expect(sZeroAfter.addressId).toBe('ADDR-02');
  });

  it('T4: opens EXCEEDED dialog before payment when projection exceeds budget', () => {
    let s = createInitialState();
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });

    const view = selectCartView(s);
    expect(view.breakdown).not.toBeNull();
    const total = view.breakdown ? view.breakdown.total : 0;

    const sPay = appReducer(s, {
      type: 'PAY_REQUESTED',
      expectedTotal: total,
      receiptId: 'RCP-1',
      paidAtIso: '2026-11-20T00:00:00.000Z',
    });

    expect(sPay.overlay.kind).toBe('BUDGET_EXCEEDED');
    expect(sPay.lastReceipt).toBeNull();

    const sDismiss = appReducer(sPay, { type: 'EXCEEDED_DISMISS' });
    expect(sDismiss.overlay.kind).toBe('NONE');
    expect(sDismiss.lastReceipt).toBeNull();

    const sAfford = appReducer(sPay, { type: 'EXCEEDED_SHOW_AFFORDABLE' });
    expect(sAfford.overlay.kind).toBe('NONE');
    expect(sAfford.budgetFilterOn).toBe(true);
  });

  it('T5: executes payment with zero-delta invariant and idempotency', () => {
    let s = createInitialState();
    s = appReducer(s, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-201' });
    const view = selectCartView(s);
    const total = view.breakdown ? view.breakdown.total : 0;

    const sPaid = appReducer(s, {
      type: 'PAY_REQUESTED',
      expectedTotal: total,
      receiptId: 'RCP-100',
      paidAtIso: '2026-11-20T00:00:00.000Z',
    });

    expect(sPaid.lastReceipt).not.toBeNull();
    expect(sPaid.lastReceipt?.paidAmount).toBe(total);
    expect(sPaid.lastReceipt?.cartTotal).toBe(total);
    expect(sPaid.lastReceipt?.checkoutTotal).toBe(total);
    expect(sPaid.lastReceipt?.delta).toBe(0);
    expect(sPaid.spentToday).toBe(s.spentToday + total);
    expect(sPaid.cart.lines).toHaveLength(0);
    expect(sPaid.cart.restaurantId).toBeNull();

    const sDouble = appReducer(sPaid, {
      type: 'PAY_REQUESTED',
      expectedTotal: total,
      receiptId: 'RCP-100',
      paidAtIso: '2026-11-20T00:00:00.000Z',
    });
    expect(sDouble).toEqual(sPaid);
  });

  it('T6: handles budget save, filter toggle, sort mode, and atomic reset', () => {
    let s = createInitialState();
    s = appReducer(s, { type: 'OVERLAY_OPEN', overlay: { kind: 'BUDGET_SETTINGS' } });
    s = appReducer(s, { type: 'BUDGET_SAVE', budget: 75000 });
    expect(s.budget).toBe(75000);
    expect(s.overlay.kind).toBe('NONE');

    s = appReducer(s, { type: 'BUDGET_FILTER_SET', on: true });
    expect(s.budgetFilterOn).toBe(true);

    s = appReducer(s, { type: 'SORT_SET', mode: 'cheapest-all-in' });
    expect(s.sortMode).toBe('cheapest-all-in');

    s = appReducer(s, { type: 'RESET_REQUESTED' });
    expect(s.overlay.kind).toBe('CONFIRM_RESET');

    const sReset = appReducer(s, { type: 'RESET_CONFIRM' });
    expect(sReset).toEqual(createInitialState());
  });
});
