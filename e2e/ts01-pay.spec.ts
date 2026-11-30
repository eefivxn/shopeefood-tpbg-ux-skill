import { expect, test } from '@playwright/test';
import { FIXTURE_SPENT_0, seedStorage } from './support/fixtures';

test.describe('TS-01 Part B: Worked Example R-01 (Steps 4–5)', () => {
  test('proceeds to checkout, pays exactly 100% budget (WARN, no dialog), and verifies receipt', async ({ page }) => {
    await seedStorage(page, {
      ...FIXTURE_SPENT_0,
      cart: {
        restaurantId: 'R-01',
        lines: [{ menuItemId: 'M-101', qty: 1 }],
        foodVoucherId: null,
        deliveryVoucherId: null,
      },
    });

    await page.goto('/keranjang');

    await expect(page.getByText('TOTAL', { exact: true })).toBeVisible();
    await expect(page.getByText('Rp50.000').first()).toBeVisible();
    await expect(page.getByText('Mepet budget', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Lanjut ke Checkout' }).click();
    await expect(page).toHaveURL('/checkout');

    await expect(page.getByText('Kos dekat kampus, Malang (data fiktif)')).toBeVisible();
    await expect(page.getByText('Sama dengan Keranjang · Selisih Rp0')).toBeVisible();

    const payButton = page.getByRole('button', { name: 'Bayar Rp50.000' });
    await expect(payButton).toBeVisible();

    await payButton.click();

    await expect(page).toHaveURL('/struk');

    await expect(page.getByText('Pembayaran berhasil (simulasi)')).toBeVisible();
    await expect(page.getByText('Tidak ada transaksi nyata.')).toBeVisible();
    await expect(page.getByText('Ayam Bakar Pak Dhe')).toBeVisible();
    await expect(page.getByText('Kos dekat kampus, Malang (data fiktif)')).toBeVisible();
    await expect(page.getByText('Paket Ayam Bakar Promo × 1')).toBeVisible();

    const breakdown = page.locator('section[aria-labelledby="rincian-title"]');
    await expect(breakdown.getByText('Subtotal item')).toBeVisible();
    await expect(breakdown.getByText('Rp30.000')).toBeVisible();
    await expect(breakdown.getByText('Selisih dari Keranjang: Rp0')).toBeVisible();

    const budgetSection = page.locator('section[aria-labelledby="struk-budget-title"]');
    await expect(budgetSection.getByText('Budget harian')).toBeVisible();
    await expect(budgetSection.getByText('Pengeluaran hari ini (diperbarui)')).toBeVisible();
    await expect(budgetSection.getByText('Sisa budget')).toBeVisible();
    await expect(budgetSection.getByText('Rp0')).toBeVisible();

    await expect(page.getByText('Sisa budget: Rp0')).toBeVisible();

    await page.getByRole('button', { name: 'Kembali ke Home' }).click();
    await expect(page).toHaveURL('/');

    await expect(page.getByText('Sisa budget: Rp0')).toBeVisible();
  });
});
