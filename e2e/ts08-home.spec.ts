import { expect, test } from '@playwright/test';
import { FIXTURE_BUDGET_NULL, seedStorage } from './support/fixtures';

test.describe('TS-08: Keadaan Budget Belum Diatur (Steps 1–3)', () => {
  test('hides budget badges, disables filter toggle, and presents budget prompt', async ({
    page,
  }) => {
    await seedStorage(page, FIXTURE_BUDGET_NULL);

    await expect(page.getByRole('banner').getByRole('button', { name: 'Atur budget' })).toBeVisible();
    await expect(page.locator('#konten').getByRole('button', { name: 'Atur budget' })).toBeVisible();
    await expect(
      page.getByText('Atur budget harianmu agar kami bisa menilai restoran yang sesuai.'),
    ).toBeVisible();

    const toggleInput = page.locator('#budget-filter-toggle');
    await expect(toggleInput).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByText('Atur budget untuk memakai filter ini')).toBeVisible();

    await page.getByLabel('Sesuai Budget Saya').click({ force: true });
    await expect(toggleInput).not.toBeChecked();

    const verifyCardsHaveEstimateAndNoBadge = async () => {
      const cards = page.locator('ul li a');
      await expect(cards).toHaveCount(6);
      for (let i = 0; i < 6; i += 1) {
        const card = cards.nth(i);
        await expect(card.getByText(/Est\. Rp.*sudah termasuk ongkir dan biaya/)).toBeVisible();
        await expect(card.getByText(/Sesuai budget|Mepet budget|Melebihi budget/)).toHaveCount(0);
      }
    };

    await verifyCardsHaveEstimateAndNoBadge();

    await page.goto('/cari');
    await verifyCardsHaveEstimateAndNoBadge();
  });

  test('allows adding items and paying directly without EXCEEDED dialog when budget is null (Step 4)', async ({
    page,
  }) => {
    await seedStorage(page, {
      ...FIXTURE_BUDGET_NULL,
      cart: {
        restaurantId: 'R-01',
        lines: [{ menuItemId: 'M-101', qty: 1 }],
        foodVoucherId: null,
        deliveryVoucherId: null,
      },
    });

    await page.goto('/keranjang');
    await expect(page.getByText('TOTAL', { exact: true })).toBeVisible();
    await expect(page.getByText('Rp50.000')).toBeVisible();

    await expect(page.locator('#konten').getByRole('button', { name: 'Atur budget' })).toBeVisible();

    await page.getByRole('button', { name: 'Lanjut ke Checkout' }).click();
    await expect(page).toHaveURL('/checkout');

    await expect(page.locator('#konten').getByRole('button', { name: 'Atur budget' })).toBeVisible();

    const payBtn = page.getByRole('button', { name: 'Bayar Rp50.000' });
    await expect(payBtn).toBeVisible();
    await payBtn.click();

    await expect(page).toHaveURL('/struk');
    await expect(page.getByText('Pembayaran berhasil (simulasi)')).toBeVisible();
    await expect(page.getByText('Selisih dari Keranjang: Rp0')).toBeVisible();

    await expect(page.locator('section[aria-labelledby="struk-budget-title"]')).toHaveCount(0);
  });
});
