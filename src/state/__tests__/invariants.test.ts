import { describe, expect, it } from 'vitest';
import { MENU_ITEMS, MENU_ITEM_LIST } from '../../data/menuItems';
import { VOUCHER_LIST } from '../../data/vouchers';
import { calculateOrder } from '../../lib/pricing';
import { resolveCart } from '../../lib/cart';
import type { AppAction } from '../reducer';
import { appReducer, createInitialState } from '../reducer';
import type { AppState } from '../../types/state';

function createRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function verifyInvariants(state: AppState, previousState: AppState | null): void {
  const isCartEmpty = state.cart.lines.length === 0;

  expect(state.cart.restaurantId === null).toBe(isCartEmpty);

  if (state.cart.restaurantId !== null && state.cart.lines.length > 0) {
    const input = resolveCart(state.cart, state.addressId);
    if (input !== null) {
      const breakdown = calculateOrder(input);
      expect(breakdown.rejectedVouchers).toHaveLength(0);
    }
  }

  for (const line of state.cart.lines) {
    expect(MENU_ITEMS[line.menuItemId].restaurantId).toBe(state.cart.restaurantId);
    expect(Number.isInteger(line.qty)).toBe(true);
    expect(line.qty).toBeGreaterThanOrEqual(1);
    expect(line.qty).toBeLessThanOrEqual(99);
  }

  if (isCartEmpty) {
    expect(state.addressId).toBe('ADDR-01');
    expect(state.cart.foodVoucherId).toBeNull();
    expect(state.cart.deliveryVoucherId).toBeNull();
  }

  if (state.overlay.kind === 'BUDGET_EXCEEDED') {
    expect(state.budget).not.toBeNull();
  }

  expect(state.pendingPriceChange !== null).toBe(state.overlay.kind === 'PRICE_CHANGE_NOTICE');

  expect(state.pendingAddItem !== null).toBe(state.overlay.kind === 'CONFIRM_REPLACE_CART');

  if (state.budgetFilterOn) {
    expect(state.budget).not.toBeNull();
  }

  if (state.lastReceipt !== null) {
    expect(state.lastReceipt.paidAmount).toBe(state.lastReceipt.checkoutTotal);
    expect(state.lastReceipt.paidAmount).toBe(state.lastReceipt.cartTotal);
    expect(state.lastReceipt.delta).toBe(0);
  }

  if (previousState !== null) {
    if (state.lastReceipt !== null && state.lastReceipt !== previousState.lastReceipt) {
      expect(state.spentToday).toBe(previousState.spentToday + state.lastReceipt.paidAmount);
    } else {
      expect(state.spentToday).toBe(previousState.spentToday);
    }
  }
}

describe('Invariants I-1..I-10 property-based testing', () => {
  it('holds across 200 random transitions', () => {
    const rng = createRng(42);
    let state = createInitialState();
    verifyInvariants(state, null);

    const addresses = ['ADDR-01', 'ADDR-02', 'ADDR-03'] as const;
    let receiptCounter = 0;

    for (let i = 0; i < 200; i += 1) {
      const prevState = state;
      const actionRoll = Math.floor(rng() * 15);
      let action: AppAction;

      switch (actionRoll) {
        case 0: {
          const item = MENU_ITEM_LIST[Math.floor(rng() * MENU_ITEM_LIST.length)];
          action = { type: 'ADD_ITEM_REQUESTED', menuItemId: item ? item.id : 'M-101' };
          break;
        }
        case 1: {
          action = { type: 'ADD_ITEM_CONFIRM_REPLACE' };
          break;
        }
        case 2: {
          action = { type: 'ADD_ITEM_CANCEL_REPLACE' };
          break;
        }
        case 3: {
          if (state.cart.lines.length > 0) {
            const line = state.cart.lines[Math.floor(rng() * state.cart.lines.length)];
            action = { type: 'LINE_INCREMENT', menuItemId: line ? line.menuItemId : 'M-101' };
          } else {
            action = { type: 'NOTICE_DISMISS' };
          }
          break;
        }
        case 4: {
          if (state.cart.lines.length > 0) {
            const line = state.cart.lines[Math.floor(rng() * state.cart.lines.length)];
            action = { type: 'LINE_DECREMENT', menuItemId: line ? line.menuItemId : 'M-101' };
          } else {
            action = { type: 'NOTICE_DISMISS' };
          }
          break;
        }
        case 5: {
          if (state.cart.lines.length > 0) {
            const line = state.cart.lines[Math.floor(rng() * state.cart.lines.length)];
            action = { type: 'LINE_REMOVE', menuItemId: line ? line.menuItemId : 'M-101' };
          } else {
            action = { type: 'CART_CLEAR' };
          }
          break;
        }
        case 6: {
          action = { type: 'CART_CLEAR' };
          break;
        }
        case 7: {
          const v = VOUCHER_LIST[Math.floor(rng() * VOUCHER_LIST.length)];
          action = { type: 'VOUCHER_APPLY', voucherId: v ? v.id : 'V-F01' };
          break;
        }
        case 8: {
          action = { type: 'VOUCHER_REMOVE', slot: rng() > 0.5 ? 'FOOD' : 'DELIVERY' };
          break;
        }
        case 9: {
          const addr = addresses[Math.floor(rng() * addresses.length)] ?? 'ADDR-01';
          if (state.overlay.kind !== 'ADDRESS_PICKER') {
            state = appReducer(state, { type: 'OVERLAY_OPEN', overlay: { kind: 'ADDRESS_PICKER' } });
          }
          action = { type: 'ADDRESS_SELECT', addressId: addr };
          break;
        }
        case 10: {
          action = { type: 'PRICE_CHANGE_ACK' };
          break;
        }
        case 11: {
          action = { type: 'PRICE_CHANGE_REVERT' };
          break;
        }
        case 12: {
          receiptCounter += 1;
          const input = resolveCart(state.cart, state.addressId);
          const total = input !== null ? calculateOrder(input).total : 0;
          action = {
            type: 'PAY_REQUESTED',
            expectedTotal: total,
            receiptId: 'RCP-' + receiptCounter,
            paidAtIso: '2026-11-20T00:00:00.000Z',
          };
          break;
        }
        case 13: {
          receiptCounter += 1;
          action = {
            type: 'EXCEEDED_CONTINUE',
            receiptId: 'RCP-' + receiptCounter,
            paidAtIso: '2026-11-20T00:00:00.000Z',
          };
          break;
        }
        case 14:
        default: {
          action = { type: 'OVERLAY_DISMISS' };
          break;
        }
      }

      state = appReducer(state, action);
      verifyInvariants(state, prevState);
    }
  });
});
