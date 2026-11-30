import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('TS-03: Cart R-02 Batas WARN (Steps 1–3)', () => {
  test('adds items from R-02, applies vouchers, and verifies WARN status at 81%', async ({
    page,
  }) => {
    await seedStorage(page, FIXTURE_DEFAULT);

    await page.goto('/restoran/R-02');

    const m201 = page.locator('article').filter({ hasText: 'Ayam Geprek Original' });
    await expect(m201.getByText('Rp17.000')).toBeVisible();
    await expect(m201.getByText('Rp15.000')).toBeVisible();
    await expect(m201.getByText('Belum termasuk pajak', { exact: true })).toBeVisible();
    await expect(m201.getByText('Est. all-in 1 porsi: Rp26.500.')).toBeVisible();

    const m203 = page.locator('article').filter({ hasText: 'Nasi Putih' });
    await expect(m203.getByText('Sudah termasuk pajak', { exact: true })).toBeVisible();

    const m204 = page.locator('article').filter({ hasText: 'Es Teh Manis' });
    await expect(m204.getByText('Sudah termasuk pajak', { exact: true })).toBeVisible();

    await m201.getByRole('button', { name: /Tambah/i }).click();
    await m203.getByRole('button', { name: /Tambah/i }).click();
    await m204.getByRole('button', { name: /Tambah/i }).click();

    await page.getByRole('button', { name: 'Lihat Keranjang' }).click();
    await expect(page).toHaveURL('/keranjang');

    const breakdown = page.locator('section[aria-labelledby="rincian-title"]');
    await expect(breakdown.getByText('Subtotal item')).toBeVisible();
    await expect(breakdown.getByText('Rp25.000')).toBeVisible();
    await expect(breakdown.getByText('Pajak restoran (10%)')).toBeVisible();
    await expect(breakdown.getByText('Rp1.500')).toBeVisible();
    await expect(breakdown.getByText('Biaya kemasan')).toBeVisible();
    await expect(
      breakdown.locator('div').filter({ hasText: 'Biaya kemasan' }).getByText('Rp3.000')
    ).toBeVisible();
    await expect(breakdown.getByText('Ongkos kirim')).toBeVisible();
    await expect(breakdown.getByText('Rp6.000')).toBeVisible();
    await expect(breakdown.getByText('Biaya layanan')).toBeVisible();
    await expect(
      breakdown.locator('div').filter({ hasText: 'Biaya layanan' }).getByText('Rp3.000')
    ).toBeVisible();
    await expect(breakdown.getByText('TOTAL', { exact: true })).toBeVisible();
    await expect(breakdown.getByText('Rp38.500')).toBeVisible();

    const tracker = page.locator('section[aria-labelledby="tracker-title"]');
    await expect(tracker.getByText('Melebihi budget', { exact: true })).toBeVisible();
    await expect(tracker.getByText('Proyeksi: Rp50.500 dari Rp50.000 (101%)')).toBeVisible();

    await page.getByRole('button', { name: /Voucher makanan: Pilih voucher/i }).click();
    const modalFood = page.locator('div[role="dialog"]');
    await expect(modalFood.getByText('Pilih voucher makanan')).toBeVisible();
    await modalFood.getByText(/Hemat Makan/i).click();
    await modalFood.getByRole('button', { name: 'Terapkan' }).click();

    await page.getByRole('button', { name: /Voucher ongkir: Pilih voucher/i }).click();
    const modalDelivery = page.locator('div[role="dialog"]');
    await expect(modalDelivery.getByText('Pilih voucher ongkir')).toBeVisible();
    await modalDelivery.getByText(/Potongan Ongkir/i).click();
    await modalDelivery.getByRole('button', { name: 'Terapkan' }).click();

    await expect(breakdown.getByText('\u2212Rp5.000').first()).toBeVisible();
    await expect(breakdown.getByText('Rp28.500')).toBeVisible();

    await expect(tracker.getByText('Mepet budget', { exact: true })).toBeVisible();
    await expect(tracker.getByText('Proyeksi: Rp40.500 dari Rp50.000 (81%)')).toBeVisible();
    await expect(
      tracker.getByText('Pesanan ini hampir menghabiskan budget hari ini. Sisa Rp9.500.'),
    ).toBeVisible();
  });

  test('proceeds to checkout and completes payment for TS-03 (Steps 4–5)', async ({ page }) => {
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
    await expect(page.getByText('TOTAL', { exact: true })).toBeVisible();
    await expect(page.locator('section[aria-labelledby="rincian-title"]').getByText('Rp28.500')).toBeVisible();

    await page.getByRole('button', { name: 'Lanjut ke Checkout' }).click();
    await expect(page).toHaveURL('/checkout');
    await expect(page.getByText('Sama dengan Keranjang · Selisih Rp0')).toBeVisible();

    const payBtn = page.getByRole('button', { name: 'Bayar Rp28.500' });
    await expect(payBtn).toBeVisible();
    await payBtn.click();

    await expect(page).toHaveURL('/struk');
    await expect(page.getByText('Pembayaran berhasil (simulasi)')).toBeVisible();
    await expect(page.getByText('Selisih dari Keranjang: Rp0')).toBeVisible();

    const receiptBudget = page.locator('section[aria-labelledby="struk-budget-title"]');
    await expect(receiptBudget.getByText('Pengeluaran hari ini (diperbarui)')).toBeVisible();
    await expect(receiptBudget.getByText('Rp40.500')).toBeVisible();
    await expect(receiptBudget.getByText('Sisa budget')).toBeVisible();
    await expect(receiptBudget.getByText('Rp9.500')).toBeVisible();

    await page.getByRole('button', { name: 'Kembali ke Home' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Sisa budget: Rp9.500')).toBeVisible();
  });
});
