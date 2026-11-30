import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('TS-02: Worked Example R-01 Exceeded & Guardrail (Steps 1–8)', () => {
  test('verifies multi-voucher, EXCEEDED dialog, Escape, Ubah pesanan, Lihat yang sesuai budget, Lanjutkan tetap, and Receipt', async ({
    page,
  }) => {
    await seedStorage(page, FIXTURE_DEFAULT);

    await page.goto('/restoran/R-01');
    const m101Card = page.locator('article').filter({ hasText: 'Paket Ayam Bakar Promo' });
    await m101Card.getByRole('button', { name: /Tambah/i }).click();

    const m104Card = page.locator('article').filter({ hasText: 'Es Jeruk' });
    await m104Card.getByRole('button', { name: /Tambah/i }).click();

    const stickyBar = page.getByLabel('Ringkasan keranjang');
    await stickyBar.getByRole('button', { name: 'Lihat Keranjang' }).click();
    await expect(page).toHaveURL('/keranjang');

    const breakdown = page.locator('section[aria-labelledby="rincian-title"]');
    await expect(breakdown.getByText('Subtotal item')).toBeVisible();
    await expect(breakdown.getByText('Rp38.000')).toBeVisible();
    await expect(breakdown.getByText('TOTAL', { exact: true })).toBeVisible();
    await expect(breakdown.getByText('Rp60.000')).toBeVisible();

    await page.getByRole('button', { name: /Voucher makanan: Pilih voucher/i }).click();
    const modalFood = page.locator('div[role="dialog"]');
    await expect(modalFood.getByText('Pilih voucher makanan')).toBeVisible();
    await modalFood.getByText(/Hemat Makan/i).click();
    await modalFood.getByRole('button', { name: 'Terapkan' }).click();

    await expect(breakdown.getByText('\u2212Rp5.000')).toBeVisible();
    await expect(breakdown.getByText('Rp55.000')).toBeVisible();

    await page.getByRole('button', { name: /Voucher ongkir: Pilih voucher/i }).click();
    const modalDelivery = page.locator('div[role="dialog"]');
    await expect(modalDelivery.getByText('Pilih voucher ongkir')).toBeVisible();
    await modalDelivery.getByText(/Gratis Ongkir/i).click();
    await modalDelivery.getByRole('button', { name: 'Terapkan' }).click();

    await expect(breakdown.getByText('\u2212Rp8.000')).toBeVisible();
    await expect(breakdown.getByText('Rp47.000')).toBeVisible();

    const tracker = page.locator('section[aria-labelledby="tracker-title"]');
    await expect(tracker.getByText('Melebihi budget', { exact: true })).toBeVisible();
    await expect(tracker.getByText('Proyeksi: Rp59.000 dari Rp50.000 (118%)')).toBeVisible();
    await expect(tracker.getByText('Pesanan ini melebihi budget hari ini sebesar Rp9.000.')).toBeVisible();

    await page.getByRole('button', { name: 'Lanjut ke Checkout' }).click();
    await expect(page).toHaveURL('/checkout');
    await expect(page.getByText('Sama dengan Keranjang · Selisih Rp0')).toBeVisible();

    const payBtn = page.getByRole('button', { name: 'Bayar Rp47.000' });
    await payBtn.click();

    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Pesanan ini melebihi budget harianmu')).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Ubah pesanan' })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(payBtn).toBeFocused();

    await payBtn.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Ubah pesanan' }).click();
    await expect(page).toHaveURL('/keranjang');
    await expect(breakdown.getByText('Rp47.000')).toBeVisible();

    await page.getByRole('button', { name: 'Lanjut ke Checkout' }).click();
    await expect(page).toHaveURL('/checkout');
    await payBtn.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Lihat yang sesuai budget' }).click();
    await expect(page).toHaveURL('/');
    const filterCheckbox = page.getByRole('checkbox', { name: /Sesuai Budget Saya/i });
    await expect(filterCheckbox).toBeChecked();
    await expect(page.getByLabel('Keranjang, 2 item')).toBeVisible();

    await page.goto('/checkout');
    await payBtn.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Lanjutkan tetap' }).click();

    await expect(page).toHaveURL('/struk');
    await expect(page.getByText('Pembayaran berhasil (simulasi)')).toBeVisible();
    await expect(page.getByText('Selisih dari Keranjang: Rp0')).toBeVisible();

    const receiptBudget = page.locator('section[aria-labelledby="struk-budget-title"]');
    await expect(receiptBudget.getByText('Pengeluaran hari ini (diperbarui)')).toBeVisible();
    await expect(receiptBudget.getByText('Rp59.000')).toBeVisible();
    await expect(receiptBudget.getByText('Sisa budget')).toBeVisible();
    await expect(receiptBudget.getByText('Rp0')).toBeVisible();
    await expect(receiptBudget.getByText('Pesanan ini melebihi budget Rp9.000.')).toBeVisible();

    await page.getByRole('button', { name: 'Kembali ke Home' }).click();
    await expect(page).toHaveURL('/');
    await expect(page.getByText('Budget terlampaui Rp9.000')).toBeVisible();
    await expect(page.getByLabel('Keranjang', { exact: true })).toBeVisible();
  });
});
