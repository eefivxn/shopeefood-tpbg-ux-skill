import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

const VIEWPORT_WIDTHS = [360, 768, 1024, 1440];

test.describe('Responsive Layout & No Horizontal Overflow (360, 768, 1024, 1440)', () => {
  const seededState = {
    ...FIXTURE_DEFAULT,
    cart: {
      restaurantId: 'R-01',
      lines: [{ menuItemId: 'M-101', qty: 1 }],
      foodVoucherId: null,
      deliveryVoucherId: null,
    },
    lastReceipt: {
      id: 'RCPT-RESPONSIVE',
      paidAtIso: new Date().toISOString(),
      restaurantId: 'R-01',
      restaurantName: 'Ayam Bakar Pak Dhe',
      addressId: 'ADDR-01',
      addressLabel: 'Kos dekat kampus, Malang (data fiktif)',
      lines: [{ menuItemId: 'M-101', name: 'Paket Ayam Bakar Promo', qty: 1, unitNetPrice: 30000, lineSubtotal: 30000 }],
      breakdown: {
        subtotal: 30000,
        taxableSubtotal: 30000,
        tax: 3000,
        packaging: 2000,
        deliveryFee: 12000,
        serviceFee: 3000,
        foodDiscount: 0,
        deliveryDiscount: 0,
        total: 50000,
        itemCount: 1,
        appliedFoodVoucher: null,
        appliedDeliveryVoucher: null,
        rejectedVouchers: [],
      },
      cartTotal: 50000,
      checkoutTotal: 50000,
      paidAmount: 50000,
      delta: 0,
      budgetSnapshot: {
        budget: 50000,
        spentBefore: 12000,
        spentAfter: 62000,
        remainingBudget: 0,
        exceededBy: 12000,
      },
    },
  };

  for (const width of VIEWPORT_WIDTHS) {
    test(`width ${width}px has no horizontal overflow on all 6 routes`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await seedStorage(page, seededState);

      const routes = ['/', '/cari', '/restoran/R-01', '/keranjang', '/checkout', '/struk'];

      for (const route of routes) {
        await page.goto(route);
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth <= window.innerWidth;
        });
        expect(overflow, `Overflow on route ${route} at width ${width}`).toBe(true);
      }
    });

    test(`width ${width}px has no horizontal overflow on all 8 overlays`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await seedStorage(page, seededState);

      const checkNoOverflow = async (name: string) => {
        const ok = await page.evaluate(() => {
          return document.documentElement.scrollWidth <= window.innerWidth;
        });
        expect(ok, `Overflow with ${name} at width ${width}`).toBe(true);
      };

      await page.goto('/');
      await page.getByRole('button', { name: /Sisa budget/ }).click();
      await expect(page.getByRole('dialog', { name: 'Budget makan harian' })).toBeVisible();
      await checkNoOverflow('BUDGET_SETTINGS');
      await page.keyboard.press('Escape');

      await page.goto('/keranjang');
      await page.getByRole('button', { name: /Info/i }).click();
      await expect(page.getByRole('dialog', { name: 'Apa saja biaya pesananmu?' })).toBeVisible();
      await checkNoOverflow('INFO_SHEET');
      await page.keyboard.press('Escape');

      await page.getByRole('button', { name: /Voucher makanan: Pilih voucher/i }).click();
      await expect(page.getByRole('dialog', { name: 'Pilih voucher makanan' })).toBeVisible();
      await checkNoOverflow('VOUCHER_PANEL');
      await page.keyboard.press('Escape');

      await page.goto('/restoran/R-02');
      const m201Card = page.locator('article').filter({ hasText: 'Ayam Geprek Original' });
      await m201Card.getByRole('button', { name: /Tambah/i }).click();
      await expect(page.getByRole('dialog', { name: 'Ganti keranjang?' })).toBeVisible();
      await checkNoOverflow('CONFIRM_REPLACE_CART');
      await page.keyboard.press('Escape');

      await page.goto('/checkout');
      await page.getByRole('button', { name: 'Ubah alamat' }).click();
      const addressModal = page.getByRole('dialog', { name: 'Pilih alamat pengiriman' });
      await expect(addressModal).toBeVisible();
      await checkNoOverflow('ADDRESS_PICKER');

      await addressModal.getByText('Rumah teman di Lowokwaru, Malang (data fiktif)').click();
      await addressModal.getByRole('button', { name: 'Pakai alamat ini' }).click();
      await expect(page.getByRole('dialog', { name: 'Total pesananmu berubah' })).toBeVisible();
      await checkNoOverflow('PRICE_CHANGE_NOTICE');
      await page.keyboard.press('Escape');

      await page.getByRole('button', { name: /Bayar Rp/ }).click();
      await expect(page.getByRole('alertdialog')).toBeVisible();
      await checkNoOverflow('BUDGET_EXCEEDED');
      await page.keyboard.press('Escape');

      await page.getByRole('button', { name: 'Menu lainnya' }).click();
      await page.getByRole('menuitem', { name: 'Reset data demo' }).click();
      await expect(page.getByRole('dialog', { name: 'Reset data demo?' })).toBeVisible();
      await checkNoOverflow('CONFIRM_RESET');
      await page.keyboard.press('Escape');
    });
  }
});
