import { floorDiv } from './intMath';

const MINUS = '\u2212';

function groupThousands(digits: string): string {
  let result = '';
  for (let i = 0; i < digits.length; i += 1) {
    const remaining = digits.length - i;
    result += digits[i];
    if (remaining > 1 && remaining % 3 === 1) {
      result += '.';
    }
  }
  return result;
}

export function formatRupiah(amount: number): string {
  if (!Number.isInteger(amount)) {
    throw new RangeError('formatRupiah: nilai harus bilangan bulat (BR-01)');
  }
  const sign = amount < 0 ? MINUS : '';
  return sign + 'Rp' + groupThousands(String(Math.abs(amount)));
}

export function formatDiscount(amount: number): string {
  if (!Number.isInteger(amount) || amount < 0) {
    throw new RangeError('formatDiscount: nilai harus bilangan bulat tidak negatif');
  }
  return MINUS + 'Rp' + groupThousands(String(amount));
}

export function formatSignedRupiah(amount: number): string {
  if (!Number.isInteger(amount)) {
    throw new RangeError('formatSignedRupiah: nilai harus bilangan bulat (BR-01)');
  }
  const sign = amount < 0 ? MINUS : '+';
  return sign + 'Rp' + groupThousands(String(Math.abs(amount)));
}

export function formatPercent(proyeksi: number, budget: number): string {
  if (!Number.isInteger(proyeksi) || !Number.isInteger(budget) || budget <= 0) {
    throw new RangeError('formatPercent: proyeksi dan budget harus bilangan bulat, budget > 0');
  }
  if (proyeksi === budget) {
    return '100%';
  }

  const tenths = floorDiv(proyeksi * 2000 + budget, 2 * budget);
  const roundedWhole = floorDiv(tenths, 10);
  const fraction = tenths % 10;

  if (proyeksi < budget) {
    const floorWhole = floorDiv(proyeksi * 100, budget);
    if (roundedWhole >= 80 && proyeksi * 100 < budget * 80) {
      return String(floorWhole) + '%';
    }
    if (roundedWhole >= 100) {
      return String(floorWhole) + '%';
    }
  } else if (proyeksi > budget) {
    const rem = (proyeksi * 100) % budget;
    const ceilWhole = floorDiv(proyeksi * 100, budget) + (rem > 0 ? 1 : 0);
    if (roundedWhole <= 100) {
      return String(ceilWhole) + '%';
    }
  }

  return fraction === 0 ? roundedWhole + '%' : roundedWhole + ',' + fraction + '%';
}

export function barPercent(proyeksi: number, budget: number): number {
  if (!Number.isInteger(proyeksi) || !Number.isInteger(budget) || budget <= 0) {
    throw new RangeError('barPercent: proyeksi dan budget harus bilangan bulat, budget > 0');
  }
  return Math.min(100, floorDiv(proyeksi * 100, budget));
}
