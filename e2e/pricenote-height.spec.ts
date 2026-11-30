import { expect, test } from '@playwright/test';
import { MENU_ITEM_LIST } from '../src/data/menuItems';
import { RESTAURANT_LIST, RESTAURANTS } from '../src/data/restaurants';
import { formatRupiah } from '../src/lib/formatRupiah';
import { estimateMenuItemAllIn } from '../src/lib/pricing';
import type { MenuItemId } from '../src/types/domain';
import { injectDeterministicFont } from './support/deterministicFont';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('DoD-06: PriceNote Two-Line Strict Height (360×640)', () => {
  test.use({ viewport: { width: 360, height: 640 } });

  test('verifies all 24 menu items have PriceNote height <= 44px, no ellipsis on line 1, exact line 2 text', async ({
    page,
  }) => {
    await seedStorage(page, FIXTURE_DEFAULT);

    const hardcodedEstimates: Record<string, string> = {
      'M-101': '50.000',
      'M-104': '25.000',
      'M-201': '26.500',
      'M-301': '25.000',
    };

    let testedCount = 0;

    for (const restaurant of RESTAURANT_LIST) {
      await page.goto('/restoran/' + restaurant.id);
      await injectDeterministicFont(page);

      const items = MENU_ITEM_LIST.filter((item) => item.restaurantId === restaurant.id);

      for (const item of items) {
        const card = page.locator('article').filter({ hasText: item.name });
        const priceNote = card.locator('button[aria-haspopup="dialog"]');
        await expect(priceNote).toBeVisible();

        const box = await priceNote.boundingBox();
        expect(box).not.toBeNull();
        if (box !== null) {
          expect(box.height).toBeLessThanOrEqual(44);
        }

        const line1 = priceNote.locator('span.truncate');
        const isTruncated = await line1.evaluate((el) => el.scrollWidth > el.clientWidth);
        expect(isTruncated).toBe(false);

        const hardcoded = hardcodedEstimates[item.id as MenuItemId];
        let expectedN: string;
        if (hardcoded !== undefined) {
          expectedN = hardcoded;
        } else {
          const rest = RESTAURANTS[item.restaurantId];
          const estimate = estimateMenuItemAllIn(rest, item);
          expectedN = formatRupiah(estimate).replace('Rp', '');
        }

        const expectedLine2 = 'Est. all-in 1 porsi: Rp' + expectedN + '.';
        const line2 = priceNote.locator('span.font-semibold');
        await expect(line2).toHaveText(expectedLine2);

        testedCount += 1;
      }
    }

    expect(testedCount).toBe(24);
  });
});
