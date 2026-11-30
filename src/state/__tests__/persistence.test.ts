import { describe, expect, it } from 'vitest';
import type { MinimalStorage } from '../persistence';
import {
  createStateFromStorage,
  loadPersistedState,
  savePersistedState,
  STORAGE_KEY,
  toPersisted,
  toPersistedDefault,
} from '../persistence';
import { appReducer, createInitialState } from '../reducer';

class MockStorage implements MinimalStorage {
  private readonly store = new Map<string, string>();
  public shouldThrow = false;
  public removedKeys: string[] = [];

  getItem(key: string): string | null {
    if (this.shouldThrow) throw new Error('Storage blocked');
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.shouldThrow) throw new Error('Storage quota exceeded');
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    if (this.shouldThrow) throw new Error('Storage blocked');
    this.removedKeys.push(key);
    this.store.delete(key);
  }
}

describe('Persistence Sanitizer S-1..S-17', () => {
  it('S-1: handles inaccessible storage without crashing', () => {
    const storage = new MockStorage();
    storage.shouldThrow = true;
    const result = loadPersistedState(storage);
    expect(result.status).toBe('STORAGE_UNAVAILABLE');
    expect(result.state).toEqual(toPersistedDefault());

    const saved = savePersistedState(storage, toPersistedDefault());
    expect(saved).toBe(false);

    const nullStorageResult = loadPersistedState(null);
    expect(nullStorageResult.status).toBe('STORAGE_UNAVAILABLE');
  });

  it('S-2: handles missing key', () => {
    const storage = new MockStorage();
    const result = loadPersistedState(storage);
    expect(result.status).toBe('DEFAULTED');
    expect(result.state).toEqual(toPersistedDefault());
  });

  it('S-3: handles corrupt JSON and removes corrupt key', () => {
    const storage = new MockStorage();
    storage.setItem(STORAGE_KEY, '{ invalid json');
    const result = loadPersistedState(storage);
    expect(result.status).toBe('DEFAULTED');
    expect(result.state).toEqual(toPersistedDefault());
    expect(storage.removedKeys).toContain(STORAGE_KEY);
  });

  it('S-4: handles non-object or invalid schemaVersion', () => {
    const storage = new MockStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify([1, 2, 3]));
    expect(loadPersistedState(storage).state).toEqual(toPersistedDefault());

    storage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 2, budget: 50000 }));
    expect(loadPersistedState(storage).state).toEqual(toPersistedDefault());
  });

  it('S-5: sanitizes budget to null if outside 10000..500000 or non-integer', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...base, budget: 5000 }));
    expect(loadPersistedState(storage).state.budget).toBeNull();

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...base, budget: 600000 }));
    expect(loadPersistedState(storage).state.budget).toBeNull();

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...base, budget: 50000.5 }));
    expect(loadPersistedState(storage).state.budget).toBeNull();

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...base, budget: 50000 }));
    expect(loadPersistedState(storage).state.budget).toBe(50000);
  });

  it('S-6: sanitizes spentToday to default 12000 if invalid', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...base, spentToday: -100 }));
    expect(loadPersistedState(storage).state.spentToday).toBe(12000);

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...base, spentToday: 1000000000 }));
    expect(loadPersistedState(storage).state.spentToday).toBe(12000);

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...base, spentToday: 25000 }));
    expect(loadPersistedState(storage).state.spentToday).toBe(25000);
  });

  it('S-7: sanitizes addressId to ADDR-01 if unknown', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();
    const cartWithItems = {
      restaurantId: 'R-01',
      lines: [{ menuItemId: 'M-101', qty: 1 }],
      foodVoucherId: null,
      deliveryVoucherId: null,
    };

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...base, cart: cartWithItems, addressId: 'ADDR-UNKNOWN' }));
    expect(loadPersistedState(storage).state.addressId).toBe('ADDR-01');

    storage.setItem(STORAGE_KEY, JSON.stringify({ ...base, cart: cartWithItems, addressId: 'ADDR-02' }));
    expect(loadPersistedState(storage).state.addressId).toBe('ADDR-02');
  });

  it('S-8: clears cart if restaurantId is invalid', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();

    storage.setItem(STORAGE_KEY, JSON.stringify({
      ...base,
      cart: { restaurantId: 'R-UNKNOWN', lines: [{ menuItemId: 'M-101', qty: 1 }] },
    }));
    expect(loadPersistedState(storage).state.cart.lines).toHaveLength(0);
    expect(loadPersistedState(storage).state.cart.restaurantId).toBeNull();
  });

  it('S-9 & S-10: discards invalid menu items and items from wrong restaurant', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();

    storage.setItem(STORAGE_KEY, JSON.stringify({
      ...base,
      cart: {
        restaurantId: 'R-01',
        lines: [
          { menuItemId: 'M-101', qty: 1 },
          { menuItemId: 'M-UNKNOWN', qty: 1 },
          { menuItemId: 'M-201', qty: 1 },
        ],
      },
    }));
    const loaded = loadPersistedState(storage).state;
    expect(loaded.cart.lines).toEqual([{ menuItemId: 'M-101', qty: 1 }]);
  });

  it('S-11 & S-12: clamps qty to 1..99 and merges duplicate lines', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();

    storage.setItem(STORAGE_KEY, JSON.stringify({
      ...base,
      cart: {
        restaurantId: 'R-01',
        lines: [
          { menuItemId: 'M-101', qty: 2.7 },
          { menuItemId: 'M-101', qty: 150 },
          { menuItemId: 'M-102', qty: -5 },
        ],
      },
    }));
    const loaded = loadPersistedState(storage).state;
    expect(loaded.cart.lines).toEqual([
      { menuItemId: 'M-101', qty: 99 },
      { menuItemId: 'M-102', qty: 1 },
    ]);
  });

  it('S-13: resets cart to empty and address to ADDR-01 if all lines are removed during sanitization', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();

    storage.setItem(STORAGE_KEY, JSON.stringify({
      ...base,
      addressId: 'ADDR-03',
      cart: {
        restaurantId: 'R-01',
        lines: [{ menuItemId: 'M-201', qty: 1 }],
      },
    }));
    const loaded = loadPersistedState(storage).state;
    expect(loaded.cart.lines).toHaveLength(0);
    expect(loaded.cart.restaurantId).toBeNull();
    expect(loaded.addressId).toBe('ADDR-01');
  });

  it('S-14: strips ineligible vouchers to null silently', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();

    storage.setItem(STORAGE_KEY, JSON.stringify({
      ...base,
      cart: {
        restaurantId: 'R-01',
        lines: [{ menuItemId: 'M-103', qty: 1 }],
        foodVoucherId: 'V-F01',
        deliveryVoucherId: 'V-D01',
      },
    }));
    const loaded = loadPersistedState(storage).state;
    expect(loaded.cart.foodVoucherId).toBeNull();
    expect(loaded.cart.deliveryVoucherId).toBeNull();
  });

  it('S-15: forces budgetFilterOn to false if budget is null', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();

    storage.setItem(STORAGE_KEY, JSON.stringify({
      ...base,
      budget: null,
      budgetFilterOn: true,
    }));
    expect(loadPersistedState(storage).state.budgetFilterOn).toBe(false);
  });

  it('S-16: sanitizes unknown sortMode to default', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();

    storage.setItem(STORAGE_KEY, JSON.stringify({
      ...base,
      sortMode: 'random-mode',
    }));
    expect(loadPersistedState(storage).state.sortMode).toBe('default');
  });

  it('S-17: ignores unknown properties', () => {
    const storage = new MockStorage();
    const base = toPersistedDefault();

    storage.setItem(STORAGE_KEY, JSON.stringify({
      ...base,
      unknownProp: 'test-value',
      anotherField: 12345,
    }));
    const loaded = loadPersistedState(storage).state;
    expect(loaded).toEqual(toPersistedDefault());
  });

  it('toPersisted: preserves previousAddressId during PRICE_CHANGE_NOTICE (BR-05)', () => {
    let state = createInitialState();
    state = appReducer(state, { type: 'ADD_ITEM_REQUESTED', menuItemId: 'M-101' });
    state = appReducer(state, { type: 'OVERLAY_OPEN', overlay: { kind: 'ADDRESS_PICKER' } });
    state = appReducer(state, { type: 'ADDRESS_SELECT', addressId: 'ADDR-02' });

    expect(state.addressId).toBe('ADDR-02');
    expect(state.pendingPriceChange).not.toBeNull();

    const persisted = toPersisted(state);
    expect(persisted.addressId).toBe('ADDR-01');
  });

  it('createStateFromStorage: initializes volatil state cleanly from storage', () => {
    const storage = new MockStorage();
    savePersistedState(storage, {
      ...toPersistedDefault(),
      budget: 100000,
    });
    const state = createStateFromStorage(storage);
    expect(state.budget).toBe(100000);
    expect(state.overlay.kind).toBe('NONE');
    expect(state.lastReceipt).toBeNull();
    expect(state.pendingPriceChange).toBeNull();
  });
});
