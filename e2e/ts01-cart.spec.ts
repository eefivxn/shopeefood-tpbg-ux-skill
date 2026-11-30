import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('TS-01 Part A: Worked Example R-01 (Steps 1–3)', () => {
  test('navigates from discovery to menu and cart with exact values', async ({ page }) => {
    await seedStorage(page, FIXTURE_DEFAULT);

    await expect(page.getByText('Sisa budget: Rp38.000')).toBeVisible();

    const r01Card = page.getByRole('link', { name: /Ayam Bakar Pak Dhe/i });
    await expect(r01Card).toBeVisible();
    await expect(r01Card.getByText('Est. Rp50.000, sudah termasuk ongkir dan biaya')).toBeVisible();
    await expect(r01Card.getByText('Melebihi budget')).toBeVisible();

    await r01Card.click();
    await expect(page).toHaveURL('/restoran/R-01');

    const m101Card = page.locator('article').filter({ hasText: 'Paket Ayam Bakar Promo' });
    await expect(m101Card.getByText('Rp30.000')).toBeVisible();
    await expect(m101Card.getByText('Belum termasuk pajak', { exact: true })).toBeVisible();
    await expect(m101Card.getByText('Belum termasuk pajak 10% + kemasan Rp2.000.')).toBeVisible();
    await expect(m101Card.getByText('Est. all-in 1 porsi: Rp50.000.')).toBeVisible();

    await m101Card.getByRole('button', { name: /Tambah/i }).click();

    const stickyBar = page.getByLabel('Ringkasan keranjang');
    await expect(stickyBar).toBeVisible();
    await expect(stickyBar.getByText('1 item')).toBeVisible();
    await expect(stickyBar.getByText('Subtotal item Rp30.000')).toBeVisible();

    await stickyBar.getByRole('button', { name: 'Lihat Keranjang' }).click();
    await expect(page).toHaveURL('/keranjang');

    const breakdown = page.locator('section[aria-labelledby="rincian-title"]');
    await expect(breakdown.getByText('Subtotal item')).toBeVisible();
    await expect(breakdown.getByText('Rp30.000')).toBeVisible();
    await expect(breakdown.getByText('Pajak restoran (10%)')).toBeVisible();
    await expect(
      breakdown.locator('div').filter({ hasText: 'Pajak restoran (10%)' }).getByText('Rp3.000')
    ).toBeVisible();
    await expect(breakdown.getByText('Biaya kemasan')).toBeVisible();
    await expect(breakdown.getByText('Rp2.000')).toBeVisible();
    await expect(breakdown.getByText('Ongkos kirim')).toBeVisible();
    await expect(breakdown.getByText('Rp12.000')).toBeVisible();
    await expect(breakdown.getByText('Biaya layanan')).toBeVisible();
    await expect(
      breakdown.locator('div').filter({ hasText: 'Biaya layanan' }).getByText('Rp3.000')
    ).toBeVisible();
    await expect(breakdown.getByText('Diskon voucher makanan')).toBeVisible();
    await expect(breakdown.getByText('\u2212Rp0').first()).toBeVisible();
    await expect(breakdown.getByText('Diskon voucher ongkir')).toBeVisible();
    await expect(breakdown.getByText('TOTAL', { exact: true })).toBeVisible();
    await expect(breakdown.getByText('Rp50.000')).toBeVisible();

    const tracker = page.locator('section[aria-labelledby="tracker-title"]');
    await expect(tracker.getByText('Melebihi budget', { exact: true })).toBeVisible();
    await expect(
      tracker.locator('div').filter({ hasText: 'Pengeluaran hari ini' }).getByText('Rp12.000', { exact: true })
    ).toBeVisible();
    await expect(
      tracker.locator('div').filter({ hasText: 'Pesanan ini' }).getByText('Rp50.000', { exact: true })
    ).toBeVisible();
    await expect(tracker.getByText('Proyeksi: Rp62.000 dari Rp50.000 (124%)')).toBeVisible();
    await expect(
      tracker.getByText('Pesanan ini melebihi budget hari ini sebesar Rp12.000.'),
    ).toBeVisible();
  });
});
