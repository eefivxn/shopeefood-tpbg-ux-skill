import { expect, test } from '@playwright/test';
import { FIXTURE_DEFAULT, seedStorage } from './support/fixtures';

test.describe('Network Isolation: Zero External Origin Requests', () => {
  test('asserts zero requests to external origins across all 6 routes', async ({ page }) => {
    const requestedUrls: string[] = [];

    page.on('request', (request) => {
      requestedUrls.push(request.url());
    });

    await seedStorage(page, {
      ...FIXTURE_DEFAULT,
      cart: {
        restaurantId: 'R-01',
        lines: [{ menuItemId: 'M-101', qty: 1 }],
        foodVoucherId: null,
        deliveryVoucherId: null,
      },
      lastReceipt: {
        id: 'RCPT-NET',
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
      await page.waitForLoadState('networkidle');
    }

    const externalRequests = requestedUrls.filter((url) => {
      if (url.startsWith('http://localhost') || url.startsWith('http://127.0.0.1')) {
        return false;
      }
      if (url.startsWith('data:') || url.startsWith('blob:')) {
        return false;
      }
      return true;
    });

    expect(
      externalRequests,
      `Expected zero external requests, but found: ${externalRequests.join(', ')}`,
    ).toEqual([]);
  });
});
