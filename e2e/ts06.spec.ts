import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('TS-06: Perubahan Budget Menjadi Rp100.000 & Kalibrasi Ulang', () => {
  test('validates input and recalibrates badges and filter upon budget change', async ({
    page,
  }) => {
    await seedStorage(page, FIXTURE_DEFAULT);

    await expect(page.getByText('Sisa budget: Rp38.000')).toBeVisible();

    const r02 = page.getByRole('link', { name: /Geprek Bu Rina/i });
    const r03 = page.getByRole('link', { name: /Nasi Goreng Mas Joko/i });
    const r04 = page.getByRole('link', { name: /Bakso Pak Slamet/i });
    const r06 = page.getByRole('link', { name: /Sate Ayam Madura/i });
    const r01 = page.getByRole('link', { name: /Ayam Bakar Pak Dhe/i });
    const r05 = page.getByRole('link', { name: /Kopi & Roti Senja/i });

    await expect(r02.getByText('Sesuai budget')).toBeVisible();
    await expect(r03.getByText('Sesuai budget')).toBeVisible();
    await expect(r04.getByText('Mepet budget')).toBeVisible();
    await expect(r06.getByText('Mepet budget')).toBeVisible();
    await expect(r01.getByText('Melebihi budget')).toBeVisible();
    await expect(r05.getByText('Melebihi budget')).toBeVisible();

    await page.getByRole('button', { name: /Sisa budget: Rp38.000/i }).click();
    const modal = page.locator('div[role="dialog"]');
    await expect(modal.getByText('Budget makan harian')).toBeVisible();

    const budgetInput = modal.locator('#budget-input');
    await expect(budgetInput).toBeFocused();

    await budgetInput.fill('50.000');
    await modal.getByRole('button', { name: 'Simpan' }).click();
    await expect(modal.getByText('Budget harus bilangan bulat tanpa desimal.')).toBeVisible();

    await budgetInput.fill('9999');
    await modal.getByRole('button', { name: 'Simpan' }).click();
    await expect(modal.getByText('Budget minimal Rp10.000.')).toBeVisible();
    await expect(modal).toBeVisible();

    await budgetInput.fill('100000');
    await modal.getByRole('button', { name: 'Simpan' }).click();

    await expect(modal).not.toBeVisible();
    await expect(page.getByText('Sisa budget: Rp88.000')).toBeVisible();

    await expect(r01.getByText('Sesuai budget')).toBeVisible();
    await expect(r02.getByText('Sesuai budget')).toBeVisible();
    await expect(r03.getByText('Sesuai budget')).toBeVisible();
    await expect(r04.getByText('Sesuai budget')).toBeVisible();
    await expect(r05.getByText('Sesuai budget')).toBeVisible();
    await expect(r06.getByText('Sesuai budget')).toBeVisible();

    await page.getByText('Sesuai Budget Saya').click();
    await expect(page.locator('p[aria-live="polite"]').filter({ hasText: /^6 restoran/ })).toBeVisible();

    await expect(r01).toBeVisible();
    await expect(r02).toBeVisible();
    await expect(r03).toBeVisible();
    await expect(r04).toBeVisible();
    await expect(r05).toBeVisible();
    await expect(r06).toBeVisible();
  });
});
