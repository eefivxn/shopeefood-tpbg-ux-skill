import { describe, expect, it } from 'vitest';
import { ADDRESSES } from '../../data/addresses';
import { MENU_ITEMS } from '../../data/menuItems';
import { RESTAURANTS } from '../../data/restaurants';
import { VOUCHERS } from '../../data/vouchers';
import { getBudgetStatus, getProjection, validateBudgetInput } from '../budget';
import { filterAndSortRestaurants } from '../discovery';
import { barPercent, formatDiscount, formatPercent, formatRupiah, formatSignedRupiah } from '../formatRupiah';
import { buildPendingPriceChange } from '../priceChange';
import { calculateOrder, evaluateVoucher } from '../pricing';

describe('Address vectors A-01..A-10', () => {
  it('A-01..A-03: Contoh C across ADDR-01, ADDR-02, ADDR-03', () => {
    const lines = [
      { item: MENU_ITEMS['M-201'], qty: 1 },
      { item: MENU_ITEMS['M-203'], qty: 1 },
      { item: MENU_ITEMS['M-204'], qty: 1 },
    ];
    const r1 = calculateOrder({
      restaurant: RESTAURANTS['R-02'],
      lines,
      address: ADDRESSES['ADDR-01'],
      foodVoucher: VOUCHERS['V-F01'],
      deliveryVoucher: VOUCHERS['V-D02'],
    });
    expect(r1.deliveryFee).toBe(6000);
    expect(r1.deliveryDiscount).toBe(5000);
    expect(r1.total).toBe(28500);

    const r2 = calculateOrder({
      restaurant: RESTAURANTS['R-02'],
      lines,
      address: ADDRESSES['ADDR-02'],
      foodVoucher: VOUCHERS['V-F01'],
      deliveryVoucher: VOUCHERS['V-D02'],
    });
    expect(r2.deliveryFee).toBe(9000);
    expect(r2.deliveryDiscount).toBe(5000);
    expect(r2.total).toBe(31500);

    const r3 = calculateOrder({
      restaurant: RESTAURANTS['R-02'],
      lines,
      address: ADDRESSES['ADDR-03'],
      foodVoucher: VOUCHERS['V-F01'],
      deliveryVoucher: VOUCHERS['V-D02'],
    });
    expect(r3.deliveryFee).toBe(11000);
    expect(r3.deliveryDiscount).toBe(5000);
    expect(r3.total).toBe(33500);
  });

  it('A-04..A-05: Contoh B with ADDR-02 and ADDR-03', () => {
    const lines = [
      { item: MENU_ITEMS['M-101'], qty: 1 },
      { item: MENU_ITEMS['M-104'], qty: 1 },
    ];
    const r2 = calculateOrder({
      restaurant: RESTAURANTS['R-01'],
      lines,
      address: ADDRESSES['ADDR-02'],
      foodVoucher: VOUCHERS['V-F01'],
      deliveryVoucher: VOUCHERS['V-D01'],
    });
    expect(r2.deliveryFee).toBe(15000);
    expect(r2.total).toBe(50000);

    const r3 = calculateOrder({
      restaurant: RESTAURANTS['R-01'],
      lines,
      address: ADDRESSES['ADDR-03'],
      foodVoucher: VOUCHERS['V-F01'],
      deliveryVoucher: VOUCHERS['V-D01'],
    });
    expect(r3.deliveryFee).toBe(17000);
    expect(r3.total).toBe(52000);
  });

  it('A-06..A-07: R-03 M-301 with ADDR-02 and ADDR-03', () => {
    const lines = [{ item: MENU_ITEMS['M-301'], qty: 1 }];
    const r2 = calculateOrder({
      restaurant: RESTAURANTS['R-03'],
      lines,
      address: ADDRESSES['ADDR-02'],
      foodVoucher: null,
      deliveryVoucher: null,
    });
    expect(r2.deliveryFee).toBe(7000);
    expect(r2.total).toBe(28000);

    const r3 = calculateOrder({
      restaurant: RESTAURANTS['R-03'],
      lines,
      address: ADDRESSES['ADDR-03'],
      foodVoucher: null,
      deliveryVoucher: null,
    });
    expect(r3.deliveryFee).toBe(9000);
    expect(r3.total).toBe(30000);
  });

  it('A-08..A-09: R-03 M-301 + V-D02 across ADDR-01 and ADDR-02', () => {
    const lines = [{ item: MENU_ITEMS['M-301'], qty: 1 }];
    const r1 = calculateOrder({
      restaurant: RESTAURANTS['R-03'],
      lines,
      address: ADDRESSES['ADDR-01'],
      foodVoucher: null,
      deliveryVoucher: VOUCHERS['V-D02'],
    });
    expect(r1.deliveryFee).toBe(4000);
    expect(r1.deliveryDiscount).toBe(4000);
    expect(r1.total).toBe(21000);

    const r2 = calculateOrder({
      restaurant: RESTAURANTS['R-03'],
      lines,
      address: ADDRESSES['ADDR-02'],
      foodVoucher: null,
      deliveryVoucher: VOUCHERS['V-D02'],
    });
    expect(r2.deliveryFee).toBe(7000);
    expect(r2.deliveryDiscount).toBe(5000);
    expect(r2.total).toBe(23000);
  });

  it('A-10 (F-09 zero-delta): R-03 M-301 + M-304 + V-D01 ADDR-01 -> ADDR-02 total remains 28.000', () => {
    const lines = [
      { item: MENU_ITEMS['M-301'], qty: 1 },
      { item: MENU_ITEMS['M-304'], qty: 1 },
    ];
    const before = calculateOrder({
      restaurant: RESTAURANTS['R-03'],
      lines,
      address: ADDRESSES['ADDR-01'],
      foodVoucher: null,
      deliveryVoucher: VOUCHERS['V-D01'],
    });
    expect(before.deliveryFee).toBe(4000);
    expect(before.deliveryDiscount).toBe(4000);
    expect(before.total).toBe(28000);

    const after = calculateOrder({
      restaurant: RESTAURANTS['R-03'],
      lines,
      address: ADDRESSES['ADDR-02'],
      foodVoucher: null,
      deliveryVoucher: VOUCHERS['V-D01'],
    });
    expect(after.deliveryFee).toBe(7000);
    expect(after.deliveryDiscount).toBe(7000);
    expect(after.total).toBe(28000);

    const change = buildPendingPriceChange({
      previousAddressId: 'ADDR-01',
      nextAddressId: 'ADDR-02',
      before,
      after,
      budget: 50000,
      spentToday: 12000,
    });
    expect(change.totalDelta).toBe(0);
    expect(change.previousTotal).toBe(28000);
    expect(change.nextTotal).toBe(28000);
  });
});

describe('Voucher evaluation E-01..E-07', () => {
  it('E-01: V-F01 with subtotal 20.000 -> shortfall 5000', () => {
    const res = evaluateVoucher(VOUCHERS['V-F01'], { restaurantId: 'R-01', subtotal: 20000 });
    expect(res.eligible).toBe(false);
    if (!res.eligible && res.reason === 'MIN_SUBTOTAL') {
      expect(res.shortfall).toBe(5000);
    }
  });

  it('E-02: V-F01 with subtotal 25.000 -> eligible (inclusive)', () => {
    const res = evaluateVoucher(VOUCHERS['V-F01'], { restaurantId: 'R-01', subtotal: 25000 });
    expect(res.eligible).toBe(true);
  });

  it('E-03: V-F02 with subtotal 27.000 -> shortfall 3000', () => {
    const res = evaluateVoucher(VOUCHERS['V-F02'], { restaurantId: 'R-02', subtotal: 27000 });
    expect(res.eligible).toBe(false);
    if (!res.eligible && res.reason === 'MIN_SUBTOTAL') {
      expect(res.shortfall).toBe(3000);
    }
  });

  it('E-04: V-D01 with subtotal 15.000 -> shortfall 5000', () => {
    const res = evaluateVoucher(VOUCHERS['V-D01'], { restaurantId: 'R-02', subtotal: 15000 });
    expect(res.eligible).toBe(false);
  });

  it('E-05: V-D02 with subtotal 15.000 -> eligible', () => {
    const res = evaluateVoucher(VOUCHERS['V-D02'], { restaurantId: 'R-02', subtotal: 15000 });
    expect(res.eligible).toBe(true);
  });

  it('E-06: V-F03 with subtotal 35.000 at R-05 -> shortfall 5000', () => {
    const res = evaluateVoucher(VOUCHERS['V-F03'], { restaurantId: 'R-05', subtotal: 35000 });
    expect(res.eligible).toBe(false);
  });

  it('E-07: V-F03 at R-01 -> RESTAURANT_MISMATCH', () => {
    const res = evaluateVoucher(VOUCHERS['V-F03'], { restaurantId: 'R-01', subtotal: 50000 });
    expect(res.eligible).toBe(false);
    if (!res.eligible) {
      expect(res.reason).toBe('RESTAURANT_MISMATCH');
    }
  });
});

describe('Budget evaluation & projection §3.10-E', () => {
  it('handles projection table cases with budget=50.000', () => {
    expect(getBudgetStatus(getProjection(12000, 20000), 50000)).toBe('OK');
    expect(getBudgetStatus(getProjection(12000, 28500), 50000)).toBe('WARN');
    expect(getBudgetStatus(getProjection(12000, 47000), 50000)).toBe('EXCEEDED');
    expect(getBudgetStatus(getProjection(0, 50000), 50000)).toBe('WARN');
    expect(getBudgetStatus(39999, 50000)).toBe('OK');
    expect(getBudgetStatus(40000, 50000)).toBe('WARN');
    expect(getBudgetStatus(50001, 50000)).toBe('EXCEEDED');
  });

  it('TS-06: budget 100.000 and spentToday 12.000 -> all 6 restaurants are OK', () => {
    const discovery = filterAndSortRestaurants({
      query: '',
      budget: 100000,
      spentToday: 12000,
      budgetFilterOn: true,
      sortMode: 'default',
    });
    expect(discovery.length).toBe(6);
    for (const card of discovery) {
      expect(card.evaluation?.status).toBe('OK');
    }
  });
});

describe('Discovery D-01..D-08', () => {
  it('D-01: Estimates for all 6 restaurants', () => {
    const discovery = filterAndSortRestaurants({
      query: '',
      budget: 50000,
      spentToday: 12000,
      budgetFilterOn: false,
      sortMode: 'default',
    });
    expect(discovery.map((d) => d.estimate)).toEqual([50000, 26500, 25000, 28500, 41900, 35000]);
  });

  it('D-03: AC-01.4 filter active, default sort -> R-02, R-03, R-04, R-06', () => {
    const discovery = filterAndSortRestaurants({
      query: '',
      budget: 50000,
      spentToday: 12000,
      budgetFilterOn: true,
      sortMode: 'default',
    });
    expect(discovery.map((d) => d.restaurant.id)).toEqual(['R-02', 'R-03', 'R-04', 'R-06']);
  });

  it('D-04: AC-01.5 sort cheapest-all-in without filter', () => {
    const discovery = filterAndSortRestaurants({
      query: '',
      budget: 50000,
      spentToday: 12000,
      budgetFilterOn: false,
      sortMode: 'cheapest-all-in',
    });
    expect(discovery.map((d) => d.restaurant.id)).toEqual(['R-03', 'R-02', 'R-04', 'R-06', 'R-05', 'R-01']);
  });

  it('D-05: Filter active + sort cheapest-all-in', () => {
    const discovery = filterAndSortRestaurants({
      query: '',
      budget: 50000,
      spentToday: 12000,
      budgetFilterOn: true,
      sortMode: 'cheapest-all-in',
    });
    expect(discovery.map((d) => d.restaurant.id)).toEqual(['R-03', 'R-02', 'R-04', 'R-06']);
  });

  it('D-06: budget=null, budgetFilterOn=true -> filter disabled, 6 restaurants', () => {
    const discovery = filterAndSortRestaurants({
      query: '',
      budget: null,
      spentToday: 12000,
      budgetFilterOn: true,
      sortMode: 'default',
    });
    expect(discovery.length).toBe(6);
  });

  it('D-07: Query "ayam" -> R-01, R-02, R-06', () => {
    const discovery = filterAndSortRestaurants({
      query: 'ayam',
      budget: 50000,
      spentToday: 12000,
      budgetFilterOn: false,
      sortMode: 'default',
    });
    expect(discovery.map((d) => d.restaurant.id)).toEqual(['R-01', 'R-02', 'R-06']);
  });

  it('D-08: Query "  SATE " -> R-06', () => {
    const discovery = filterAndSortRestaurants({
      query: '  SATE ',
      budget: 50000,
      spentToday: 12000,
      budgetFilterOn: false,
      sortMode: 'default',
    });
    expect(discovery.map((d) => d.restaurant.id)).toEqual(['R-06']);
  });
});

describe('Budget input validation §3.10-G', () => {
  it('validates empty input', () => {
    expect(validateBudgetInput('').ok).toBe(false);
    expect(validateBudgetInput('   ').ok).toBe(false);
  });

  it('validates valid input', () => {
    expect(validateBudgetInput('50000')).toEqual({ ok: true, value: 50000 });
    expect(validateBudgetInput(' 50000 ')).toEqual({ ok: true, value: 50000 });
    expect(validateBudgetInput('00050000')).toEqual({ ok: true, value: 50000 });
    expect(validateBudgetInput('10000')).toEqual({ ok: true, value: 10000 });
    expect(validateBudgetInput('500000')).toEqual({ ok: true, value: 500000 });
  });

  it('validates out of bounds and invalid characters', () => {
    expect(validateBudgetInput('9999').ok).toBe(false);
    expect(validateBudgetInput('0').ok).toBe(false);
    expect(validateBudgetInput('500001').ok).toBe(false);
    expect(validateBudgetInput('50.000').ok).toBe(false);
    expect(validateBudgetInput('50,5').ok).toBe(false);
    expect(validateBudgetInput('-1').ok).toBe(false);
    expect(validateBudgetInput('abc').ok).toBe(false);
  });
});

describe('formatRupiah & formatPercent DESIGN-SYSTEM §3.4 + F-19', () => {
  const rupiahPattern = /^[\u2212+]?Rp\d{1,3}(\.\d{3})*$/;

  it('formats rupiah correctly', () => {
    expect(formatRupiah(30000)).toBe('Rp30.000');
    expect(formatRupiah(0)).toBe('Rp0');
    expect(formatRupiah(999)).toBe('Rp999');
    expect(formatRupiah(1000)).toBe('Rp1.000');
    expect(formatRupiah(500000)).toBe('Rp500.000');
    expect(formatRupiah(1250000)).toBe('Rp1.250.000');
    expect(formatRupiah(-5000)).toBe('\u2212Rp5.000');

    expect(formatDiscount(5000)).toBe('\u2212Rp5.000');
    expect(formatDiscount(0)).toBe('\u2212Rp0');

    expect(formatSignedRupiah(3000)).toBe('+Rp3.000');
    expect(formatSignedRupiah(0)).toBe('+Rp0');
    expect(formatSignedRupiah(-1000)).toBe('\u2212Rp1.000');

    const samples = [
      formatRupiah(30000), formatRupiah(0), formatRupiah(999), formatRupiah(1000),
      formatRupiah(500000), formatRupiah(1250000), formatRupiah(-5000),
      formatDiscount(5000), formatDiscount(0),
      formatSignedRupiah(3000), formatSignedRupiah(0), formatSignedRupiah(-1000),
    ];
    for (const s of samples) {
      expect(s).toMatch(rupiahPattern);
      expect(s).not.toContain('\u00A0');
      expect(s).not.toContain('\u202F');
      expect(s).not.toContain('\u2009');
    }
  });

  it('formats percent correctly with Level 0 F-19 reconciliation', () => {
    expect(formatPercent(40500, 50000)).toBe('81%');
    expect(formatPercent(40000, 50000)).toBe('80%');
    expect(formatPercent(53900, 50000)).toBe('107,8%');
    expect(formatPercent(59000, 50000)).toBe('118%');
    expect(formatPercent(50000, 50000)).toBe('100%');

    expect(formatPercent(39999, 50000)).toBe('79%');
    expect(formatPercent(50001, 50000)).toBe('101%');

    expect(barPercent(40500, 50000)).toBe(81);
    expect(barPercent(59000, 50000)).toBe(100);
  });
});
