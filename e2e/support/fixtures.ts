import type { Page } from '@playwright/test';
import type { PersistedState } from '../../src/types/state';

export const FIXTURE_DEFAULT: PersistedState = {
  schemaVersion: 1,
  budget: 50000,
  spentToday: 12000,
  addressId: 'ADDR-01',
  cart: {
    restaurantId: null,
    lines: [],
    foodVoucherId: null,
    deliveryVoucherId: null,
  },
  budgetFilterOn: false,
  sortMode: 'default',
};

export const FIXTURE_SPENT_0: PersistedState = {
  schemaVersion: 1,
  budget: 50000,
  spentToday: 0,
  addressId: 'ADDR-01',
  cart: {
    restaurantId: null,
    lines: [],
    foodVoucherId: null,
    deliveryVoucherId: null,
  },
  budgetFilterOn: false,
  sortMode: 'default',
};

export const FIXTURE_BUDGET_NULL: PersistedState = {
  schemaVersion: 1,
  budget: null,
  spentToday: 12000,
  addressId: 'ADDR-01',
  cart: {
    restaurantId: null,
    lines: [],
    foodVoucherId: null,
    deliveryVoucherId: null,
  },
  budgetFilterOn: false,
  sortMode: 'default',
};

export async function seedStorage(page: Page, fixture: PersistedState): Promise<void> {
  await page.goto('/');
  await page.evaluate((data) => {
    window.localStorage.setItem('tpbg:v1', JSON.stringify(data));
  }, fixture);
  await page.reload();
}
