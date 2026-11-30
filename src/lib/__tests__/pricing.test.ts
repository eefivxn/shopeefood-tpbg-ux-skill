import { describe, expect, it } from 'vitest';
import { ADDRESSES } from '../../data/addresses';
import { MENU_ITEMS } from '../../data/menuItems';
import { RESTAURANTS } from '../../data/restaurants';
import { VOUCHERS } from '../../data/vouchers';
import { floorDiv } from '../intMath';
import { calculateOrder, estimateMenuItemAllIn, estimateRestaurantAllIn } from '../pricing';

describe('pricing.ts domain engine', () => {
  it('P-01: Worked Example R-01 1x M-101 -> total 50.000', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-01'],
      lines: [{ item: MENU_ITEMS['M-101'], qty: 1 }],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: null,
      deliveryVoucher: null,
    });
    expect(res.subtotal).toBe(30000);
    expect(res.tax).toBe(3000);
    expect(res.packaging).toBe(2000);
    expect(res.deliveryFee).toBe(12000);
    expect(res.serviceFee).toBe(3000);
    expect(res.foodDiscount).toBe(0);
    expect(res.deliveryDiscount).toBe(0);
    expect(res.total).toBe(50000);
  });

  it('P-02: AC-03.1 R-01 M-101 + M-104 -> total 60.000', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-01'],
      lines: [
        { item: MENU_ITEMS['M-101'], qty: 1 },
        { item: MENU_ITEMS['M-104'], qty: 1 },
      ],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: null,
      deliveryVoucher: null,
    });
    expect(res.subtotal).toBe(38000);
    expect(res.taxableSubtotal).toBe(30000);
    expect(res.tax).toBe(3000);
    expect(res.packaging).toBe(4000);
    expect(res.deliveryFee).toBe(12000);
    expect(res.serviceFee).toBe(3000);
    expect(res.total).toBe(60000);
  });

  it('P-03: AC-03.2 idem with V-F01 -> total 55.000', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-01'],
      lines: [
        { item: MENU_ITEMS['M-101'], qty: 1 },
        { item: MENU_ITEMS['M-104'], qty: 1 },
      ],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: VOUCHERS['V-F01'],
      deliveryVoucher: null,
    });
    expect(res.foodDiscount).toBe(5000);
    expect(res.total).toBe(55000);
  });

  it('P-04: Contoh B / TS-02 idem with V-F01 + V-D01 -> total 47.000', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-01'],
      lines: [
        { item: MENU_ITEMS['M-101'], qty: 1 },
        { item: MENU_ITEMS['M-104'], qty: 1 },
      ],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: VOUCHERS['V-F01'],
      deliveryVoucher: VOUCHERS['V-D01'],
    });
    expect(res.foodDiscount).toBe(5000);
    expect(res.deliveryDiscount).toBe(8000);
    expect(res.total).toBe(47000);
  });

  it('P-05: Contoh C / TS-03 R-02 M-201 + M-203 + M-204 with V-F01 + V-D02 -> total 28.500', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-02'],
      lines: [
        { item: MENU_ITEMS['M-201'], qty: 1 },
        { item: MENU_ITEMS['M-203'], qty: 1 },
        { item: MENU_ITEMS['M-204'], qty: 1 },
      ],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: VOUCHERS['V-F01'],
      deliveryVoucher: VOUCHERS['V-D02'],
    });
    expect(res.subtotal).toBe(25000);
    expect(res.taxableSubtotal).toBe(15000);
    expect(res.tax).toBe(1500);
    expect(res.packaging).toBe(3000);
    expect(res.deliveryFee).toBe(6000);
    expect(res.serviceFee).toBe(3000);
    expect(res.foodDiscount).toBe(5000);
    expect(res.deliveryDiscount).toBe(5000);
    expect(res.total).toBe(28500);
  });

  it('P-06: idem P-05 without voucher -> total 38.500', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-02'],
      lines: [
        { item: MENU_ITEMS['M-201'], qty: 1 },
        { item: MENU_ITEMS['M-203'], qty: 1 },
        { item: MENU_ITEMS['M-204'], qty: 1 },
      ],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: null,
      deliveryVoucher: null,
    });
    expect(res.total).toBe(38500);
  });

  it('P-07: TS-04 R-02 M-201 + M-203 with V-D02 -> total 27.500', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-02'],
      lines: [
        { item: MENU_ITEMS['M-201'], qty: 1 },
        { item: MENU_ITEMS['M-203'], qty: 1 },
      ],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: null,
      deliveryVoucher: VOUCHERS['V-D02'],
    });
    expect(res.subtotal).toBe(20000);
    expect(res.tax).toBe(1500);
    expect(res.packaging).toBe(2000);
    expect(res.deliveryFee).toBe(6000);
    expect(res.serviceFee).toBe(3000);
    expect(res.deliveryDiscount).toBe(5000);
    expect(res.total).toBe(27500);
  });

  it('P-08: TS-05 R-03 M-301 -> total 25.000', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-03'],
      lines: [{ item: MENU_ITEMS['M-301'], qty: 1 }],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: null,
      deliveryVoucher: null,
    });
    expect(res.subtotal).toBe(18000);
    expect(res.taxableSubtotal).toBe(0);
    expect(res.tax).toBe(0);
    expect(res.packaging).toBe(1000);
    expect(res.deliveryFee).toBe(4000);
    expect(res.serviceFee).toBe(2000);
    expect(res.total).toBe(25000);
  });

  it('P-09: R-04 M-401x2 + M-402 -> total 67.000', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-04'],
      lines: [
        { item: MENU_ITEMS['M-401'], qty: 2 },
        { item: MENU_ITEMS['M-402'], qty: 1 },
      ],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: null,
      deliveryVoucher: null,
    });
    expect(res.subtotal).toBe(50000);
    expect(res.taxableSubtotal).toBe(30000);
    expect(res.tax).toBe(3000);
    expect(res.packaging).toBe(3000);
    expect(res.deliveryFee).toBe(8000);
    expect(res.serviceFee).toBe(3000);
    expect(res.total).toBe(67000);
  });

  it('P-10: R-01 M-101 + M-104 with V-F02 (percent) -> total 52.400', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-01'],
      lines: [
        { item: MENU_ITEMS['M-101'], qty: 1 },
        { item: MENU_ITEMS['M-104'], qty: 1 },
      ],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: VOUCHERS['V-F02'],
      deliveryVoucher: null,
    });
    expect(res.subtotal).toBe(38000);
    expect(res.foodDiscount).toBe(7600);
    expect(res.total).toBe(52400);
  });

  it('P-11 (F-01 errata): R-01 M-101 + M-102 + M-103 with V-F02 -> tax 4.500, total 62.500', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-01'],
      lines: [
        { item: MENU_ITEMS['M-101'], qty: 1 },
        { item: MENU_ITEMS['M-102'], qty: 1 },
        { item: MENU_ITEMS['M-103'], qty: 1 },
      ],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: VOUCHERS['V-F02'],
      deliveryVoucher: null,
    });
    expect(res.subtotal).toBe(45000);
    expect(res.taxableSubtotal).toBe(45000);
    expect(res.tax).toBe(4500);
    expect(res.packaging).toBe(6000);
    expect(res.deliveryFee).toBe(12000);
    expect(res.serviceFee).toBe(3000);
    expect(res.foodDiscount).toBe(8000);
    expect(res.deliveryDiscount).toBe(0);
    expect(res.total).toBe(62500);
  });

  it('P-12: R-03 M-301 + M-304 with V-D01 -> discount capped by shipping -> total 28.000', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-03'],
      lines: [
        { item: MENU_ITEMS['M-301'], qty: 1 },
        { item: MENU_ITEMS['M-304'], qty: 1 },
      ],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: null,
      deliveryVoucher: VOUCHERS['V-D01'],
    });
    expect(res.subtotal).toBe(24000);
    expect(res.deliveryFee).toBe(4000);
    expect(res.deliveryDiscount).toBe(4000);
    expect(res.total).toBe(28000);
  });

  it('P-13: R-05 M-503x2 with V-F03 -> total 90.000', () => {
    const res = calculateOrder({
      restaurant: RESTAURANTS['R-05'],
      lines: [{ item: MENU_ITEMS['M-503'], qty: 2 }],
      address: ADDRESSES['ADDR-01'],
      foodVoucher: VOUCHERS['V-F03'],
      deliveryVoucher: null,
    });
    expect(res.subtotal).toBe(70000);
    expect(res.taxableSubtotal).toBe(70000);
    expect(res.tax).toBe(7000);
    expect(res.packaging).toBe(4000);
    expect(res.deliveryFee).toBe(15000);
    expect(res.serviceFee).toBe(4000);
    expect(res.foodDiscount).toBe(10000);
    expect(res.total).toBe(90000);
  });

  it('BR-06 tax rounding vectors', () => {
    expect(floorDiv(15 * 10 + 50, 100)).toBe(2);
    expect(floorDiv(14 * 10 + 50, 100)).toBe(1);
    expect(floorDiv(5 * 10 + 50, 100)).toBe(1);
    expect(floorDiv(4 * 10 + 50, 100)).toBe(0);
    expect(floorDiv(15000 * 10 + 50, 100)).toBe(1500);
    expect(floorDiv(30000 * 10 + 50, 100)).toBe(3000);
  });

  it('estimates and restaurant cards all-in', () => {
    expect(estimateRestaurantAllIn(RESTAURANTS['R-01'], MENU_ITEMS['M-101'])).toBe(50000);
    expect(estimateRestaurantAllIn(RESTAURANTS['R-02'], MENU_ITEMS['M-201'])).toBe(26500);
    expect(estimateRestaurantAllIn(RESTAURANTS['R-03'], MENU_ITEMS['M-301'])).toBe(25000);
    expect(estimateRestaurantAllIn(RESTAURANTS['R-04'], MENU_ITEMS['M-401'])).toBe(28500);
    expect(estimateRestaurantAllIn(RESTAURANTS['R-05'], MENU_ITEMS['M-501'])).toBe(41900);
    expect(estimateRestaurantAllIn(RESTAURANTS['R-06'], MENU_ITEMS['M-601'])).toBe(35000);
    expect(estimateMenuItemAllIn(RESTAURANTS['R-01'], MENU_ITEMS['M-104'])).toBe(25000);
  });
});
