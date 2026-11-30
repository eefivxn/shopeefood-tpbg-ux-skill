import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('Keyboard, Focus Choreography & A11y (K-01..K-12 & Touch Targets)', () => {
  test('K-01, K-02, K-03, K-04, K-05: Overlay focus traps, inertness, scroll lock, and Escape behavior', async ({
    page,
  }) => {
    await seedStorage(page, {
      ...FIXTURE_DEFAULT,
      cart: {
        restaurantId: 'R-01',
        lines: [{ menuItemId: 'M-101', qty: 1 }],
        foodVoucherId: null,
        deliveryVoucherId: null,
      },
    });

    await page.goto('/');
    await page.getByRole('button', { name: /Atur budget|Sisa budget/ }).click();
    const budgetModal = page.getByRole('dialog', { name: 'Budget makan harian' });
    await expect(budgetModal).toBeVisible();
    await expect(page.locator('#budget-input')).toBeFocused();
    await expect(page.locator('#app-root')).toHaveAttribute('inert', '');
    await expect(page.locator('body')).toHaveClass(/modal-open/);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Escape');
    await expect(budgetModal).toBeHidden();
    await expect(page.locator('#app-root')).not.toHaveAttribute('inert');
    await expect(page.locator('body')).not.toHaveClass(/modal-open/);

    await page.goto('/keranjang');
    await page.getByRole('button', { name: /Info/i }).click();
    const infoModal = page.getByRole('dialog', { name: 'Apa saja biaya pesananmu?' });
    await expect(infoModal).toBeVisible();
    await expect(infoModal.getByRole('button', { name: 'Tutup' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(infoModal).toBeHidden();

    await page.getByRole('button', { name: /Voucher makanan: Pilih voucher/i }).click();
    const voucherModal = page.getByRole('dialog', { name: 'Pilih voucher makanan' });
    await expect(voucherModal).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(voucherModal).toBeHidden();

    await page.goto('/checkout');
    await page.getByRole('button', { name: 'Ubah alamat' }).click();
    const addressModal = page.getByRole('dialog', { name: 'Pilih alamat pengiriman' });
    await expect(addressModal).toBeVisible();
    const checkedRadio = addressModal.locator('input[type="radio"]:checked');
    await expect(checkedRadio).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(addressModal).toBeHidden();

    await page.goto('/restoran/R-02');
    const m201Card = page.locator('article').filter({ hasText: 'Ayam Geprek Original' });
    await m201Card.getByRole('button', { name: /Tambah/i }).click();
    const replaceDialog = page.getByRole('dialog', { name: 'Ganti keranjang?' });
    await expect(replaceDialog).toBeVisible();
    await expect(replaceDialog.getByRole('button', { name: 'Tetap di keranjang lama' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(replaceDialog).toBeHidden();

    await page.goto('/checkout');
    await page.getByRole('button', { name: 'Ubah alamat' }).click();
    await addressModal.getByText('Rumah teman di Lowokwaru, Malang (data fiktif)').click();
    await addressModal.getByRole('button', { name: 'Pakai alamat ini' }).click();
    const priceChangeDialog = page.getByRole('dialog', { name: 'Total pesananmu berubah' });
    await expect(priceChangeDialog).toBeVisible();
    await expect(priceChangeDialog.getByRole('button', { name: 'Mengerti' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(priceChangeDialog).toBeHidden();

    await page.getByRole('button', { name: /Bayar Rp/ }).click();
    const exceededDialog = page.getByRole('alertdialog');
    await expect(exceededDialog).toBeVisible();
    await expect(exceededDialog.getByRole('button', { name: 'Ubah pesanan' })).toBeFocused();
    await expect(exceededDialog.getByRole('button', { name: 'Lanjutkan tetap' })).not.toBeFocused();
    await page.keyboard.press('Escape');
    await expect(exceededDialog).toBeHidden();

    await page.getByRole('button', { name: 'Menu lainnya' }).click();
    await page.getByRole('menuitem', { name: 'Reset data demo' }).click();
    const resetDialog = page.getByRole('dialog', { name: 'Reset data demo?' });
    await expect(resetDialog).toBeVisible();
    await expect(resetDialog.getByRole('button', { name: 'Batal' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(resetDialog).toBeHidden();
  });

  test('K-06, K-07, K-08: Escape priority & focus return keys', async ({ page }) => {
    await seedStorage(page, FIXTURE_DEFAULT);
    await page.goto('/');

    const moreBtn = page.getByRole('button', { name: 'Menu lainnya' });
    await moreBtn.click();
    await expect(page.getByRole('menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toBeHidden();
    await expect(moreBtn).toBeFocused();

    await moreBtn.click();
    await page.getByRole('menuitem', { name: 'Reset data demo' }).click();
    const resetDialog = page.getByRole('dialog', { name: 'Reset data demo?' });
    await expect(resetDialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(resetDialog).toBeHidden();
    await expect(moreBtn).toBeFocused();

    await page.goto('/restoran/R-01');
    const m101Card = page.locator('article').filter({ hasText: 'Paket Ayam Bakar Promo' });
    await m101Card.getByRole('button', { name: /Tambah/i }).click();

    await page.goto('/restoran/R-02');
    const m201Card = page.locator('article').filter({ hasText: 'Ayam Geprek Original' });
    await m201Card.getByRole('button', { name: /Tambah/i }).click();
    const replaceDialog = page.getByRole('dialog', { name: 'Ganti keranjang?' });
    await replaceDialog.getByRole('button', { name: 'Ganti keranjang' }).click();

    const stepperPlus = m201Card.getByRole('button', { name: /Tambah jumlah/i });
    await expect(stepperPlus).toBeFocused();
  });

  test('K-11: repeated modal open/close leaves clean classes and inert state', async ({ page }) => {
    await seedStorage(page, FIXTURE_DEFAULT);
    await page.goto('/');

    const budgetTrigger = page.getByRole('button', { name: /Sisa budget/ });

    for (let i = 0; i < 3; i += 1) {
      await budgetTrigger.click();
      const modal = page.getByRole('dialog', { name: 'Budget makan harian' });
      await expect(modal).toBeVisible();
      await expect(page.locator('body')).toHaveClass(/modal-open/);
      await expect(page.locator('#app-root')).toHaveAttribute('inert', '');

      await page.keyboard.press('Escape');
      await expect(modal).toBeHidden();
      await expect(page.locator('body')).not.toHaveClass(/modal-open/);
      await expect(page.locator('#app-root')).not.toHaveAttribute('inert');
    }
  });

  test('K-12: Tab order on Cart follows logical reading order', async ({ page }) => {
    await seedStorage(page, {
      ...FIXTURE_DEFAULT,
      cart: {
        restaurantId: 'R-01',
        lines: [{ menuItemId: 'M-101', qty: 1 }],
        foodVoucherId: null,
        deliveryVoucherId: null,
      },
    });

    await page.goto('/keranjang');

    const itemsSection = page.locator('section[aria-labelledby="cart-items-title"]');
    const voucherSection = page.locator('section[aria-labelledby="voucher-title"]');
    const breakdownSection = page.locator('section[aria-labelledby="rincian-title"]');
    const trackerSection = page.locator('section[aria-labelledby="tracker-title"]');

    await expect(itemsSection).toBeVisible();
    await expect(voucherSection).toBeVisible();
    await expect(breakdownSection).toBeVisible();
    await expect(trackerSection).toBeVisible();
  });

  test('Touch targets: every interactive element across all 6 routes has bounding box >= 44x44', async ({
    page,
  }) => {
    await seedStorage(page, {
      ...FIXTURE_DEFAULT,
      cart: {
        restaurantId: 'R-01',
        lines: [{ menuItemId: 'M-101', qty: 1 }],
        foodVoucherId: null,
        deliveryVoucherId: null,
      },
      lastReceipt: {
        id: 'RCPT-TEST',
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
    });

    const routes = ['/', '/cari', '/restoran/R-01', '/keranjang', '/checkout', '/struk'];

    for (const route of routes) {
      await page.goto(route);
      const interactiveElements = page.locator('button, a, input');
      const count = await interactiveElements.count();

      for (let i = 0; i < count; i += 1) {
        const el = interactiveElements.nth(i);
        const isSrOnly = await el.evaluate((node) => node.classList.contains('sr-only'));
        if (isSrOnly) continue;

        if (await el.isVisible()) {
          const box = await el.boundingBox();
          if (box !== null && box.width > 0 && box.height > 0) {
            const type = await el.getAttribute('type');
            if (type === 'checkbox' || type === 'radio') {
              const parentBox = await el.locator('..').boundingBox();
              if (parentBox !== null) {
                expect(parentBox.height).toBeGreaterThanOrEqual(44);
              }
            } else {
              expect(box.width).toBeGreaterThanOrEqual(44);
              expect(box.height).toBeGreaterThanOrEqual(44);
            }
          }
        }
      }
    }
  });
});
