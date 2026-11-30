import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('TS-04: Pelepasan Otomatis Voucher Saat Subtotal Turun', () => {
  test('releases food voucher automatically when subtotal drops below minimum', async ({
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

    await page.goto('/keranjang');

    const m204Row = page.locator('li').filter({ hasText: 'Es Teh Manis' });
    await m204Row.getByRole('button', { name: 'Hapus', exact: true }).click();

    await expect(page.getByRole('button', { name: /Voucher makanan: Pilih voucher/i })).toBeVisible();
    await expect(page.getByText('Potongan Ongkir')).toBeVisible();

    const banner = page.locator('div[role="status"]');
    await expect(
      banner.getByText('Hemat Makan dilepas karena subtotal di bawah minimum Rp25.000. Total dihitung ulang.'),
    ).toBeVisible();

    const breakdown = page.locator('section[aria-labelledby="rincian-title"]');
    await expect(breakdown.getByText('Subtotal item')).toBeVisible();
    await expect(breakdown.getByText('Rp20.000')).toBeVisible();
    await expect(breakdown.getByText('Pajak restoran (10%)')).toBeVisible();
    await expect(breakdown.getByText('Rp1.500')).toBeVisible();
    await expect(breakdown.getByText('Biaya kemasan')).toBeVisible();
    await expect(breakdown.getByText('Rp2.000')).toBeVisible();
    await expect(breakdown.getByText('Ongkos kirim')).toBeVisible();
    await expect(breakdown.getByText('Rp6.000')).toBeVisible();
    await expect(breakdown.getByText('Biaya layanan')).toBeVisible();
    await expect(breakdown.getByText('Rp3.000')).toBeVisible();
    await expect(breakdown.getByText('TOTAL', { exact: true })).toBeVisible();
    await expect(breakdown.getByText('Rp27.500')).toBeVisible();

    const tracker = page.locator('section[aria-labelledby="tracker-title"]');
    await expect(tracker.getByText('Sesuai budget', { exact: true })).toBeVisible();
    await expect(tracker.getByText('Proyeksi: Rp39.500 dari Rp50.000 (79%)')).toBeVisible();

    await page.getByRole('button', { name: /Voucher makanan: Pilih voucher/i }).click();
    const modal = page.locator('div[role="dialog"]');
    await expect(modal.getByText('Voucher belum dapat dipakai')).toBeVisible();

    const vf01Item = modal.locator('div[aria-disabled="true"]').filter({ hasText: 'Hemat Makan' });
    await expect(vf01Item).toBeVisible();
    await expect(vf01Item.getByText('Kurang Rp5.000 dari minimum belanja.')).toBeVisible();
  });
});
