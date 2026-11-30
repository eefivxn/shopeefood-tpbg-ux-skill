import { describe, expect, it } from 'vitest';
import { ADDRESS_LIST, ADDRESSES } from '../addresses';
import { MENU_ITEM_LIST, MENU_ITEMS } from '../menuItems';
import { DEFAULT_PROFILE } from '../profile';
import { RESTAURANT_LIST, RESTAURANTS } from '../restaurants';
import { VOUCHER_LIST, VOUCHERS } from '../vouchers';

describe('Mock data integrity', () => {
  it('has 6 restaurants matching PRD §9.2', () => {
    expect(RESTAURANT_LIST.length).toBe(6);
    expect(Object.keys(RESTAURANTS).length).toBe(6);
    expect(RESTAURANTS['R-01'].name).toBe('Ayam Bakar Pak Dhe');
    expect(RESTAURANTS['R-01'].baseDeliveryFee).toBe(12000);
    expect(RESTAURANTS['R-01'].taxRatePercent).toBe(10);
    expect(RESTAURANTS['R-01'].packagingFeePerItem).toBe(2000);
    expect(RESTAURANTS['R-01'].serviceFee).toBe(3000);
  });

  it('has 24 menu items matching PRD §9.3', () => {
    expect(MENU_ITEM_LIST.length).toBe(24);
    expect(Object.keys(MENU_ITEMS).length).toBe(24);

    expect(MENU_ITEMS['M-101'].listPrice).toBe(30000);
    expect(MENU_ITEMS['M-101'].discount).toBe(0);
    expect(MENU_ITEMS['M-101'].taxStatus).toBe('NOT_INCLUDED');

    expect(MENU_ITEMS['M-201'].listPrice).toBe(17000);
    expect(MENU_ITEMS['M-201'].discount).toBe(2000);
    expect(MENU_ITEMS['M-201'].taxStatus).toBe('NOT_INCLUDED');

    expect(MENU_ITEMS['M-301'].listPrice).toBe(18000);
    expect(MENU_ITEMS['M-301'].discount).toBe(0);
    expect(MENU_ITEMS['M-301'].taxStatus).toBe('INCLUDED');
  });

  it('has 5 vouchers matching PRD §9.4', () => {
    expect(VOUCHER_LIST.length).toBe(5);
    expect(Object.keys(VOUCHERS).length).toBe(5);
    expect(VOUCHERS['V-F01'].minSubtotal).toBe(25000);
    expect(VOUCHERS['V-F02'].minSubtotal).toBe(30000);
    expect(VOUCHERS['V-F03'].onlyRestaurantId).toBe('R-05');

    const vd01 = VOUCHERS['V-D01'];
    expect(vd01.valueType === 'FIXED' && vd01.value).toBe(8000);

    const vd02 = VOUCHERS['V-D02'];
    expect(vd02.valueType === 'FIXED' && vd02.value).toBe(5000);
  });

  it('has 3 addresses matching UX-SPEC §4.5.1', () => {
    expect(ADDRESS_LIST.length).toBe(3);
    expect(Object.keys(ADDRESSES).length).toBe(3);
    expect(ADDRESSES['ADDR-01'].deliveryFeeDelta).toBe(0);
    expect(ADDRESSES['ADDR-02'].deliveryFeeDelta).toBe(3000);
    expect(ADDRESSES['ADDR-03'].deliveryFeeDelta).toBe(5000);
  });

  it('has default profile matching PRD §9.1', () => {
    expect(DEFAULT_PROFILE.budget).toBe(50000);
    expect(DEFAULT_PROFILE.spentToday).toBe(12000);
    expect(DEFAULT_PROFILE.addressId).toBe('ADDR-01');
    expect(DEFAULT_PROFILE.budgetFilterOn).toBe(false);
    expect(DEFAULT_PROFILE.sortMode).toBe('default');
  });
});
