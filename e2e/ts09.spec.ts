import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('TS-09: Discovery Sort and Search (AC-01.5, AC-01.6)', () => {
  test('sorts by cheapest all-in, searches keywords, handles empty results, and carries filters', async ({
    page,
  }) => {
    await seedStorage(page, FIXTURE_DEFAULT);

    await page.getByLabel('Urutkan:').selectOption('cheapest-all-in');
    const sortedCards = page.locator('ul li a');
    await expect(sortedCards.nth(0)).toContainText('Nasi Goreng Mas Joko');
    await expect(sortedCards.nth(1)).toContainText('Geprek Bu Rina');
    await expect(sortedCards.nth(2)).toContainText('Bakso Pak Slamet');
    await expect(sortedCards.nth(3)).toContainText('Sate Ayam Madura');
    await expect(sortedCards.nth(4)).toContainText('Kopi & Roti Senja');
    await expect(sortedCards.nth(5)).toContainText('Ayam Bakar Pak Dhe');

    await page.getByLabel('Urutkan:').selectOption('default');

    const searchInput = page.getByPlaceholder('Cari nama restoran atau kategori...');
    await searchInput.fill('ayam');
    await searchInput.press('Enter');

    await expect(page).toHaveURL('/cari?q=ayam');
    await expect(page.locator('p[aria-live="polite"]')).toHaveText("3 hasil untuk 'ayam'");

    const ayamCards = page.locator('ul li a');
    await expect(ayamCards).toHaveCount(3);
    await expect(ayamCards.nth(0)).toContainText('Ayam Bakar Pak Dhe');
    await expect(ayamCards.nth(1)).toContainText('Geprek Bu Rina');
    await expect(ayamCards.nth(2)).toContainText('Sate Ayam Madura');

    const searchInCari = page.getByPlaceholder('Cari nama restoran atau kategori...');
    await searchInCari.fill('  SATE ');
    await expect(page.locator('ul li a')).toHaveCount(1);
    await expect(page.locator('ul li a').first()).toContainText('Sate Ayam Madura');

    await searchInCari.fill('pizza');
    await expect(page.getByText("Tidak ada hasil untuk 'pizza'.")).toBeVisible();
    const clearBtn = page.getByRole('button').filter({ hasText: 'Hapus kata kunci' });
    await expect(clearBtn).toBeVisible();

    await clearBtn.click();
    await expect(page.locator('ul li a')).toHaveCount(6);

    await page.getByText('Sesuai Budget Saya').click();
    await expect(page.locator('ul li a')).toHaveCount(4);
  });
});
