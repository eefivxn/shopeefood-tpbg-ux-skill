import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('TS-11: Route Guards, Anti Double-Submit & A-10 Zero-Delta Address Change', () => {
  test('redirects unauthorized direct URL access with replace', async ({ page }) => {
    await seedStorage(page, FIXTURE_DEFAULT);

    await page.goto('/checkout');
    await expect(page).toHaveURL('/keranjang');

    await page.goto('/struk');
    await expect(page).toHaveURL('/');

    await page.goto('/restoran/R-999');
    await expect(page).toHaveURL('/');
  });

  test('anti double-submit prevents multiple receipt creation and double spentToday deduction', async ({
    page,
  }) => {
    await seedStorage(page, {
      ...FIXTURE_DEFAULT,
      spentToday: 12000,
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
    const payBtn = page.getByRole('button', { name: 'Bayar Rp28.500' });
    await expect(payBtn).toBeVisible();

    await payBtn.dblclick();

    await expect(page).toHaveURL('/struk');
    const receiptBudget = page.locator('section[aria-labelledby="struk-budget-title"]');
    await expect(receiptBudget.getByText('Pengeluaran hari ini (diperbarui)')).toBeVisible();
    await expect(receiptBudget.getByText('Rp40.500')).toBeVisible();

    const stored = await page.evaluate(() => {
      const item = window.localStorage.getItem('tpbg:v1');
      return item !== null ? JSON.parse(item) : null;
    });
    expect(stored.spentToday).toBe(40500);
  });

  test('vector A-10 zero-delta address change does not show dialog and announces via live region', async ({
    page,
  }) => {
    await seedStorage(page, {
      ...FIXTURE_DEFAULT,
      cart: {
        restaurantId: 'R-03',
        lines: [
          { menuItemId: 'M-301', qty: 1 },
          { menuItemId: 'M-304', qty: 1 },
        ],
        foodVoucherId: null,
        deliveryVoucherId: 'V-D01',
      },
    });

    await page.goto('/checkout');
    await expect(page.getByText('TOTAL', { exact: true })).toBeVisible();
    await expect(page.locator('section[aria-labelledby="rincian-title"]').getByText('Rp28.000')).toBeVisible();
    await expect(page.getByText('Kos dekat kampus, Malang (data fiktif)')).toBeVisible();

    await page.getByRole('button', { name: 'Ubah alamat' }).click();
    const addressModal = page.getByRole('dialog', { name: 'Pilih alamat pengiriman' });
    await expect(addressModal).toBeVisible();

    await addressModal.getByText('Rumah teman di Lowokwaru, Malang (data fiktif)').click();
    await addressModal.getByRole('button', { name: 'Pakai alamat ini' }).click();

    await expect(page.getByRole('dialog', { name: 'Total pesananmu berubah' })).toHaveCount(0);

    await expect(page.getByText('Rumah teman di Lowokwaru, Malang (data fiktif)')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="rincian-title"]').getByText('Rp28.000')).toBeVisible();

    const liveRegion = page.locator('#address-live-status');
    await expect(liveRegion).toContainText('Alamat pengiriman diperbarui.');
  });
});
