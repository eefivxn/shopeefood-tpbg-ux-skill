import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('TS-07: Address Change, Price Change Notice & Budget Status Shift (Steps 1–6)', () => {
  test('verifies address change dialog, causes, revert, acknowledge, cart sync, and OK to WARN status shift', async ({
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
    await expect(page.getByText('TOTAL', { exact: true })).toBeVisible();
    await expect(page.locator('section[aria-labelledby="rincian-title"]').getByText('Rp28.500')).toBeVisible();
    await expect(page.getByText('Sama dengan Keranjang · Selisih Rp0')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Bayar Rp28.500' })).toBeVisible();

    await page.getByRole('button', { name: 'Ubah alamat' }).click();
    const addressModal = page.getByRole('dialog', { name: 'Pilih alamat pengiriman' });
    await expect(addressModal).toBeVisible();
    await addressModal.getByText('Rumah teman di Lowokwaru, Malang (data fiktif)').click();
    await addressModal.getByRole('button', { name: 'Pakai alamat ini' }).click();

    const priceChangeDialog = page.getByRole('dialog', { name: 'Total pesananmu berubah' });
    await expect(priceChangeDialog).toBeVisible();
    await expect(priceChangeDialog.getByRole('button', { name: 'Mengerti' })).toBeFocused();

    await expect(priceChangeDialog.getByText('Rp28.500')).toBeVisible();
    await expect(priceChangeDialog.getByText('Rp31.500')).toBeVisible();
    await expect(priceChangeDialog.getByRole('definition').filter({ hasText: '+Rp3.000' })).toBeVisible();

    await expect(
      priceChangeDialog.getByText('Alamat diganti ke Rumah teman di Lowokwaru, Malang (data fiktif)'),
    ).toBeVisible();
    await expect(
      priceChangeDialog.getByText(/Ongkos kirim:.*Rp6\.000.*→.*Rp9\.000.*\(\+Rp3\.000\)/),
    ).toBeVisible();
    await expect(priceChangeDialog.getByText('Diskon voucher ongkir: tidak berubah')).toBeVisible();

    await priceChangeDialog.getByRole('button', { name: 'Kembalikan alamat sebelumnya' }).click();
    await expect(priceChangeDialog).toBeHidden();
    await expect(page.getByText('Kos dekat kampus, Malang (data fiktif)')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="rincian-title"]').getByText('Rp28.500')).toBeVisible();

    await page.getByRole('button', { name: 'Ubah alamat' }).click();
    await addressModal.getByText('Rumah teman di Lowokwaru, Malang (data fiktif)').click();
    await addressModal.getByRole('button', { name: 'Pakai alamat ini' }).click();

    await expect(priceChangeDialog).toBeVisible();
    await priceChangeDialog.getByRole('button', { name: 'Mengerti' }).click();
    await expect(priceChangeDialog).toBeHidden();

    await expect(page.getByText('Rumah teman di Lowokwaru, Malang (data fiktif)', { exact: true })).toBeVisible();
    await expect(page.locator('section[aria-labelledby="rincian-title"]').getByText('Rp31.500')).toBeVisible();
    await expect(page.getByText('Sama dengan Keranjang · Selisih Rp0')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Bayar Rp31.500' })).toBeVisible();
    await expect(
      page.getByText(
        'Total berubah dari Rp28.500 menjadi Rp31.500 karena alamat diganti ke Rumah teman di Lowokwaru, Malang (data fiktif).',
      ),
    ).toBeVisible();

    await page.goto('/keranjang');
    const cartBreakdown = page.locator('section[aria-labelledby="rincian-title"]');
    await expect(
      cartBreakdown.locator('div').filter({ hasText: 'Ongkos kirim' }).getByText('Rp9.000'),
    ).toBeVisible();
    await expect(cartBreakdown.getByText('Rp31.500')).toBeVisible();

    await seedStorage(page, {
      ...FIXTURE_DEFAULT,
      cart: {
        restaurantId: 'R-03',
        lines: [{ menuItemId: 'M-301', qty: 1 }],
        foodVoucherId: null,
        deliveryVoucherId: null,
      },
    });

    await page.goto('/checkout');
    await expect(page.locator('section[aria-labelledby="rincian-title"]').getByText('Rp25.000')).toBeVisible();

    await page.getByRole('button', { name: 'Ubah alamat' }).click();
    await addressModal.getByText('Rumah teman di Lowokwaru, Malang (data fiktif)').click();
    await addressModal.getByRole('button', { name: 'Pakai alamat ini' }).click();

    await expect(priceChangeDialog).toBeVisible();
    await expect(priceChangeDialog.getByText('Rp25.000')).toBeVisible();
    await expect(priceChangeDialog.getByText('Rp28.000')).toBeVisible();
    await expect(
      priceChangeDialog.getByText('Berubah dari Sesuai budget menjadi Mepet budget (80%).'),
    ).toBeVisible();
  });
});
