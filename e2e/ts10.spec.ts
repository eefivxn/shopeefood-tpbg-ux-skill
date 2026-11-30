import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('TS-10: Cross-Restaurant Guard, Voucher Replace, Info Sheet & Empty State', () => {
  test('verifies AC-02.4, AC-02.5, AC-03.4, AC-03.7, and AC-03.8', async ({ page }) => {
    await seedStorage(page, FIXTURE_DEFAULT);

    await page.goto('/restoran/R-01');
    const m104 = page.locator('article').filter({ hasText: 'Es Jeruk' });
    await expect(m104.getByText('Sudah termasuk pajak', { exact: true })).toBeVisible();
    await expect(m104.getByText('Est. all-in 1 porsi: Rp25.000.')).toBeVisible();

    const priceNoteBtn = m104.locator('button[aria-haspopup="dialog"]');
    await priceNoteBtn.click();

    const infoModal = page.locator('div[role="dialog"]');
    await expect(infoModal.getByText('Apa saja biaya pesananmu?')).toBeVisible();
    const closeBtn = infoModal.getByRole('button', { name: 'Tutup' });
    await expect(closeBtn).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(infoModal).not.toBeVisible();
    await expect(priceNoteBtn).toBeFocused();

    const m101 = page.locator('article').filter({ hasText: 'Paket Ayam Bakar Promo' });
    await m101.getByRole('button', { name: /Tambah/i }).click();

    await page.goto('/keranjang');
    await page.getByRole('button', { name: /Voucher makanan: Pilih voucher/i }).click();

    const voucherModal = page.locator('div[role="dialog"]');
    await voucherModal.getByText(/Hemat Makan/i).click();
    await voucherModal.getByRole('button', { name: 'Terapkan' }).click();

    await expect(page.getByRole('button', { name: 'Hemat Makan' })).toBeVisible();

    await page.getByRole('button', { name: 'Hemat Makan' }).click();
    await voucherModal.getByText(/Diskon 20% Makan/i).click();
    await voucherModal.getByRole('button', { name: 'Terapkan' }).click();

    const banner = page.locator('[role="status"]');
    await expect(banner.getByText('Hemat Makan diganti Diskon 20% Makan.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Diskon 20% Makan' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Hemat Makan' })).not.toBeVisible();

    await page.goto('/restoran/R-02');
    const m201 = page.locator('article').filter({ hasText: 'Ayam Geprek Original' });
    await m201.getByRole('button', { name: /Tambah/i }).click();

    const replaceDialog = page.locator('div[role="dialog"]');
    await expect(replaceDialog.getByText('Ganti keranjang?')).toBeVisible();
    const stayBtn = replaceDialog.getByRole('button', { name: 'Tetap di keranjang lama' });
    await expect(stayBtn).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(replaceDialog).not.toBeVisible();

    await expect(m201.getByRole('button', { name: /Tambah/i })).toBeVisible();

    await m201.getByRole('button', { name: /Tambah/i }).click();
    await expect(replaceDialog.getByText('Ganti keranjang?')).toBeVisible();
    await replaceDialog.getByRole('button', { name: 'Ganti keranjang' }).click();
    await expect(replaceDialog).not.toBeVisible();

    const stepperIncrement = m201.locator('[data-focus-key="add-item:M-201"]');
    await expect(stepperIncrement).toBeFocused();

    await page.goto('/keranjang');
    await expect(page.getByText('Ayam Geprek Original')).toBeVisible();

    const removeBtn = page.getByRole('button', { name: 'Hapus Ayam Geprek Original dari keranjang' });
    await removeBtn.click();

    await expect(page.getByText('Keranjangmu kosong.')).toBeVisible();
    await expect(
      page.getByText(
        'Pilih menu dari restoran favoritmu untuk mulai menghitung estimasi biaya dan budget.'
      )
    ).toBeVisible();

    const checkoutBtn = page.getByRole('button', { name: 'Lanjut ke Checkout' });
    await expect(checkoutBtn).toBeDisabled();
    await expect(checkoutBtn).toHaveAttribute('aria-disabled', 'true');
  });
});
