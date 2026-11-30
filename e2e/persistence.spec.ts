import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('Persistence & Resilience (DoD-11)', () => {
  test('refresh keeps budget, spentToday, and cart items', async ({ page }) => {
    await seedStorage(page, {
      ...FIXTURE_DEFAULT,
      budget: 60000,
      spentToday: 15000,
      cart: {
        restaurantId: 'R-01',
        lines: [{ menuItemId: 'M-101', qty: 2 }],
        foodVoucherId: null,
        deliveryVoucherId: null,
      },
    });

    await page.goto('/keranjang');
    await expect(page.getByText('Sisa budget: Rp45.000')).toBeVisible();
    await expect(page.getByText('Subtotal item')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="rincian-title"]').getByText('Rp60.000')).toBeVisible();

    await page.reload();

    await expect(page.getByText('Sisa budget: Rp45.000')).toBeVisible();
    await expect(page.getByText('Subtotal item')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="rincian-title"]').getByText('Rp60.000')).toBeVisible();
  });

  test('corrupted localStorage loads default state without crashing', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      window.localStorage.setItem('tpbg:v1', '{corrupted json');
    });
    await page.reload();
    await expect(page.getByText('Sisa budget: Rp38.000')).toBeVisible();

    await page.evaluate(() => {
      window.localStorage.setItem('tpbg:v1', JSON.stringify({ schemaVersion: 99, budget: 50000 }));
    });
    await page.reload();
    await expect(page.getByText('Sisa budget: Rp38.000')).toBeVisible();

    await page.evaluate(() => {
      window.localStorage.setItem(
        'tpbg:v1',
        JSON.stringify({
          schemaVersion: 1,
          budget: 999999999,
          spentToday: 0,
          addressId: 'ADDR-01',
          cart: { restaurantId: null, lines: [], foodVoucherId: null, deliveryVoucherId: null },
          budgetFilterOn: false,
          sortMode: 'default',
        }),
      );
    });
    await page.reload();
    await expect(page.getByRole('banner').getByText('Atur budget')).toBeVisible();
    await expect(page.getByText('Sisa budget')).not.toBeVisible();
  });

  test('refresh while price-change dialog is open does not leave unannounced address change', async ({
    page,
  }) => {
    await seedStorage(page, {
      ...FIXTURE_DEFAULT,
      cart: {
        restaurantId: 'R-02',
        lines: [
          { menuItemId: 'M-201', qty: 1 },
          { menuItemId: 'M-203', qty: 1 },
          { menuItemId: 'M-204', qty: 1 },
        ],
        foodVoucherId: 'V-F01',
        deliveryVoucherId: 'V-D02',
      },
    });

    await page.goto('/checkout');
    await expect(page.getByText('Kos dekat kampus, Malang (data fiktif)')).toBeVisible();

    await page.getByRole('button', { name: 'Ubah alamat' }).click();
    const addressModal = page.getByRole('dialog', { name: 'Pilih alamat pengiriman' });
    await addressModal.getByText('Rumah teman di Lowokwaru, Malang (data fiktif)').click();
    await addressModal.getByRole('button', { name: 'Pakai alamat ini' }).click();

    const priceChangeDialog = page.getByRole('dialog', { name: 'Total pesananmu berubah' });
    await expect(priceChangeDialog).toBeVisible();

    await page.reload();

    await expect(page.getByText('Kos dekat kampus, Malang (data fiktif)')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="rincian-title"]').getByText('Rp28.500')).toBeVisible();
  });

  test('Reset data demo resets atomically and navigates to / with replace', async ({ page }) => {
    await seedStorage(page, {
      ...FIXTURE_DEFAULT,
      budget: 100000,
      spentToday: 40000,
      cart: {
        restaurantId: 'R-01',
        lines: [{ menuItemId: 'M-101', qty: 1 }],
        foodVoucherId: null,
        deliveryVoucherId: null,
      },
    });

    await page.goto('/keranjang');
    await expect(page.getByText('Sisa budget: Rp60.000')).toBeVisible();

    await page.getByRole('button', { name: 'Menu lainnya' }).click();
    await page.getByRole('menuitem', { name: 'Reset data demo' }).click();

    const resetDialog = page.getByRole('dialog', { name: 'Reset data demo?' });
    await expect(resetDialog).toBeVisible();
    await resetDialog.getByRole('button', { name: 'Reset' }).click();

    await expect(page).toHaveURL('/');

    await expect(page.getByText('Sisa budget: Rp38.000')).toBeVisible();
    await expect(page.getByLabel('Keranjang', { exact: true })).toBeVisible();
  });
});
