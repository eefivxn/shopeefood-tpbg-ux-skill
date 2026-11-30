import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('TS-05: Cart R-03 Pajak Rp0 & Status OK', () => {
  test('verifies tax-included items show Rp0 tax with explanatory note and OK status', async ({
    page,
  }) => {
    await seedStorage(page, FIXTURE_DEFAULT);

    await page.goto('/restoran/R-03');

    const m301 = page.locator('article').filter({ hasText: 'Nasi Goreng Ayam' });
    await expect(m301.getByText('Sudah termasuk pajak', { exact: true })).toBeVisible();
    await expect(m301.getByText('Sudah termasuk pajak. Kemasan Rp1.000.')).toBeVisible();
    await expect(m301.getByText('Est. all-in 1 porsi: Rp25.000.')).toBeVisible();

    await m301.getByRole('button', { name: /Tambah/i }).click();
    await page.getByRole('button', { name: 'Lihat Keranjang' }).click();
    await expect(page).toHaveURL('/keranjang');

    const breakdown = page.locator('section[aria-labelledby="rincian-title"]');
    await expect(breakdown.getByText('Subtotal item')).toBeVisible();
    await expect(breakdown.getByText('Rp18.000')).toBeVisible();
    await expect(breakdown.getByText('Pajak restoran (10%)')).toBeVisible();
    await expect(breakdown.getByText('Rp0', { exact: true })).toBeVisible();
    await expect(breakdown.getByText('Semua item sudah termasuk pajak')).toBeVisible();
    await expect(breakdown.getByText('Biaya kemasan')).toBeVisible();
    await expect(breakdown.getByText('Rp1.000')).toBeVisible();
    await expect(breakdown.getByText('Ongkos kirim')).toBeVisible();
    await expect(breakdown.getByText('Rp4.000')).toBeVisible();
    await expect(breakdown.getByText('Biaya layanan')).toBeVisible();
    await expect(breakdown.getByText('Rp2.000')).toBeVisible();
    await expect(breakdown.getByText('TOTAL', { exact: true })).toBeVisible();
    await expect(breakdown.getByText('Rp25.000')).toBeVisible();

    const tracker = page.locator('section[aria-labelledby="tracker-title"]');
    await expect(tracker.getByText('Sesuai budget', { exact: true })).toBeVisible();
    await expect(tracker.getByText('Proyeksi: Rp37.000 dari Rp50.000 (74%)')).toBeVisible();
    await expect(tracker.getByText('Pesanan ini masih aman untuk budget hari ini.')).toBeVisible();
  });
});
