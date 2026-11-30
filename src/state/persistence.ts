import { ADDRESSES, DEFAULT_ADDRESS_ID } from '../data/addresses';
import { MENU_ITEMS } from '../data/menuItems';
import { DEFAULT_PROFILE } from '../data/profile';
import { RESTAURANTS } from '../data/restaurants';
import { VOUCHERS } from '../data/vouchers';
import { BUDGET_MAX, BUDGET_MIN } from '../lib/budget';
import { computeCartSubtotal, createEmptyCart } from '../lib/cart';
import { clampInt } from '../lib/intMath';
import { evaluateVoucher } from '../lib/pricing';
import type {
  AddressId,
  MenuItemId,
  RestaurantId,
  SortMode,
  VoucherId,
  VoucherSlot,
} from '../types/domain';
import type { AppState, CartLine, CartState, PersistedState } from '../types/state';
import { QTY_MAX, QTY_MIN } from '../types/state';

export const STORAGE_KEY = 'tpbg:v1';
const MAX_SPENT = 999999999;

export interface MinimalStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function hasOwn(obj: object, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isRestaurantId(value: unknown): value is RestaurantId {
  return typeof value === 'string' && hasOwn(RESTAURANTS, value);
}

function isMenuItemId(value: unknown): value is MenuItemId {
  return typeof value === 'string' && hasOwn(MENU_ITEMS, value);
}

function isVoucherId(value: unknown): value is VoucherId {
  return typeof value === 'string' && hasOwn(VOUCHERS, value);
}

function isAddressId(value: unknown): value is AddressId {
  return typeof value === 'string' && hasOwn(ADDRESSES, value);
}

function isSortMode(value: unknown): value is SortMode {
  return value === 'default' || value === 'cheapest-all-in';
}

function sanitizeVoucherSlot(
  raw: unknown,
  slot: VoucherSlot,
  restaurantId: RestaurantId,
  subtotal: number,
): VoucherId | null {
  if (!isVoucherId(raw)) return null;
  const voucher = VOUCHERS[raw];
  if (voucher.slot !== slot) return null;
  const evaluation = evaluateVoucher(voucher, { restaurantId, subtotal });
  return evaluation.eligible ? voucher.id : null;
}

export function sanitizeCart(raw: unknown): CartState {
  if (!isRecord(raw)) return createEmptyCart();
  const restaurantId = raw['restaurantId'];
  const rawLines = raw['lines'];
  if (!isRestaurantId(restaurantId) || !Array.isArray(rawLines)) return createEmptyCart();

  const merged = new Map<MenuItemId, number>();
  for (const entry of rawLines) {
    if (!isRecord(entry)) continue;
    const id = entry['menuItemId'];
    const qty = entry['qty'];
    if (!isMenuItemId(id) || typeof qty !== 'number' || !Number.isFinite(qty)) continue;
    if (MENU_ITEMS[id].restaurantId !== restaurantId) continue;
    const clamped = clampInt(Math.floor(qty), QTY_MIN, QTY_MAX);
    const existing = merged.get(id);
    if (existing === undefined) {
      merged.set(id, clamped);
    } else {
      merged.set(id, clampInt(existing + clamped, QTY_MIN, QTY_MAX));
    }
  }

  const lines: CartLine[] = [];
  merged.forEach((qty, menuItemId) => {
    lines.push({ menuItemId, qty });
  });
  if (lines.length === 0) return createEmptyCart();

  const subtotal = computeCartSubtotal(lines);
  return {
    restaurantId,
    lines,
    foodVoucherId: sanitizeVoucherSlot(raw['foodVoucherId'], 'FOOD', restaurantId, subtotal),
    deliveryVoucherId: sanitizeVoucherSlot(raw['deliveryVoucherId'], 'DELIVERY', restaurantId, subtotal),
  };
}

export function sanitizePersisted(raw: unknown): PersistedState {
  if (!isRecord(raw) || raw['schemaVersion'] !== 1) return toPersistedDefault();

  const rawBudget = raw['budget'];
  const budget =
    typeof rawBudget === 'number' &&
    Number.isInteger(rawBudget) &&
    rawBudget >= BUDGET_MIN &&
    rawBudget <= BUDGET_MAX
      ? rawBudget
      : null;

  const rawSpent = raw['spentToday'];
  const spentToday =
    typeof rawSpent === 'number' && Number.isSafeInteger(rawSpent) && rawSpent >= 0 && rawSpent <= MAX_SPENT
      ? rawSpent
      : DEFAULT_PROFILE.spentToday;

  const cart = sanitizeCart(raw['cart']);
  const rawAddress = raw['addressId'];
  const addressId: AddressId =
    cart.lines.length > 0 && isAddressId(rawAddress) ? rawAddress : DEFAULT_ADDRESS_ID;

  const rawFilter = raw['budgetFilterOn'];
  const budgetFilterOn = budget !== null && rawFilter === true;
  const rawSort = raw['sortMode'];
  const sortMode: SortMode = isSortMode(rawSort) ? rawSort : 'default';

  return { schemaVersion: 1, budget, spentToday, addressId, cart, budgetFilterOn, sortMode };
}

export function toPersisted(state: AppState): PersistedState {
  return {
    schemaVersion: 1,
    budget: state.budget,
    spentToday: state.spentToday,
    addressId: state.pendingPriceChange === null ? state.addressId : state.pendingPriceChange.previousAddressId,
    cart: state.cart,
    budgetFilterOn: state.budgetFilterOn,
    sortMode: state.sortMode,
  };
}

export function toPersistedDefault(): PersistedState {
  return {
    schemaVersion: 1,
    budget: DEFAULT_PROFILE.budget,
    spentToday: DEFAULT_PROFILE.spentToday,
    addressId: DEFAULT_PROFILE.addressId,
    cart: createEmptyCart(),
    budgetFilterOn: DEFAULT_PROFILE.budgetFilterOn,
    sortMode: DEFAULT_PROFILE.sortMode,
  };
}

export type LoadStatus = 'LOADED' | 'DEFAULTED' | 'STORAGE_UNAVAILABLE';

export interface LoadResult {
  readonly state: PersistedState;
  readonly status: LoadStatus;
}

export function loadPersistedState(storage: MinimalStorage | null): LoadResult {
  if (storage === null) return { state: toPersistedDefault(), status: 'STORAGE_UNAVAILABLE' };
  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { state: toPersistedDefault(), status: 'STORAGE_UNAVAILABLE' };
  }
  if (raw === null) return { state: toPersistedDefault(), status: 'DEFAULTED' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    try {
      storage.removeItem(STORAGE_KEY);
    } catch {
      return { state: toPersistedDefault(), status: 'DEFAULTED' };
    }
    return { state: toPersistedDefault(), status: 'DEFAULTED' };
  }
  return { state: sanitizePersisted(parsed), status: 'LOADED' };
}

export function savePersistedState(storage: MinimalStorage | null, state: PersistedState): boolean {
  if (storage === null) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function createStateFromStorage(storage: MinimalStorage | null): AppState {
  const loaded = loadPersistedState(storage).state;
  return {
    schemaVersion: 1,
    budget: loaded.budget,
    spentToday: loaded.spentToday,
    addressId: loaded.addressId,
    cart: loaded.cart,
    budgetFilterOn: loaded.budgetFilterOn,
    sortMode: loaded.sortMode,
    pendingAddItem: null,
    pendingPriceChange: null,
    lastPriceChange: null,
    inlineNotice: null,
    lastReceipt: null,
    overlay: { kind: 'NONE' },
    overflowMenuOpen: false,
    noticeSeq: 0,
  };
}
