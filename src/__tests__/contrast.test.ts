import { describe, expect, it } from 'vitest';

const PALETTE: Record<string, string> = {
  white: '#ffffff',
  'stone-50': '#fafaf9',
  'stone-100': '#f5f5f4',
  'stone-200': '#e7e5e4',
  'stone-300': '#d6d3d1',
  'stone-500': '#78716c',
  'stone-600': '#57534e',
  'stone-700': '#44403c',
  'stone-900': '#1c1917',
  'orange-50': '#fff7ed',
  'orange-100': '#ffedd5',
  'orange-700': '#c2410c',
  'orange-800': '#9a3412',
  'orange-900': '#7c2d12',
  'emerald-50': '#ecfdf5',
  'emerald-700': '#047857',
  'emerald-800': '#065f46',
  'amber-50': '#fffbeb',
  'amber-700': '#b45309',
  'amber-900': '#78350f',
  'rose-50': '#fff1f2',
  'rose-700': '#be123c',
  'rose-800': '#9f1239',
};

function hexToRgb(hex: string): [number, number, number] {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return [r, g, b];
}

function channelLuminance(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

function contrastRatio(hex1: string, hex2: string): number {
  const l1 = relativeLuminance(hex1);
  const l2 = relativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('DESIGN-SYSTEM §2.6 WCAG 2.1 AA Contrast Compliance', () => {
  interface ContrastCheck {
    bg: string;
    fg: string;
    minRatio: number;
    description: string;
    type: 'text' | 'ui' | 'forbidden';
  }

  const PAIRS: ContrastCheck[] = [
    { bg: 'white', fg: 'stone-900', minRatio: 4.5, description: 'Judul, angka utama', type: 'text' },
    { bg: 'stone-50', fg: 'stone-900', minRatio: 4.5, description: 'Teks di latar halaman', type: 'text' },
    { bg: 'stone-100', fg: 'stone-900', minRatio: 4.5, description: 'Banner info', type: 'text' },
    { bg: 'white', fg: 'stone-600', minRatio: 4.5, description: 'Meta dan label', type: 'text' },
    { bg: 'stone-50', fg: 'stone-600', minRatio: 4.5, description: 'Meta di latar halaman', type: 'text' },
    { bg: 'stone-100', fg: 'stone-600', minRatio: 4.5, description: 'Teks di atas surface-muted', type: 'text' },
    { bg: 'stone-100', fg: 'stone-700', minRatio: 4.5, description: 'Teks price note', type: 'text' },
    { bg: 'white', fg: 'stone-500', minRatio: 4.5, description: 'Placeholder, teks bantu di putih', type: 'text' },
    { bg: 'stone-50', fg: 'stone-500', minRatio: 4.5, description: 'Teks bantu di latar halaman', type: 'text' },
    { bg: 'stone-100', fg: 'stone-500', minRatio: 4.5, description: 'Dilarang untuk teks (fails 4.5:1)', type: 'forbidden' },
    { bg: 'orange-700', fg: 'white', minRatio: 4.5, description: 'Tombol utama', type: 'text' },
    { bg: 'orange-800', fg: 'white', minRatio: 4.5, description: 'Hover tombol utama', type: 'text' },
    { bg: 'white', fg: 'orange-700', minRatio: 4.5, description: 'Tautan, ikon aksen', type: 'text' },
    { bg: 'orange-50', fg: 'orange-700', minRatio: 4.5, description: 'Ikon dan teks aksen di tint', type: 'text' },
    { bg: 'orange-50', fg: 'orange-800', minRatio: 4.5, description: 'Teks brand di tint', type: 'text' },
    { bg: 'orange-50', fg: 'orange-900', minRatio: 4.5, description: 'Teks banner ajakan', type: 'text' },
    { bg: 'emerald-50', fg: 'emerald-800', minRatio: 4.5, description: 'Teks status OK', type: 'text' },
    { bg: 'emerald-50', fg: 'emerald-700', minRatio: 4.5, description: 'Ikon status OK', type: 'text' },
    { bg: 'white', fg: 'emerald-800', minRatio: 4.5, description: 'Nilai potongan', type: 'text' },
    { bg: 'stone-200', fg: 'emerald-700', minRatio: 3.0, description: 'Isian bar OK', type: 'ui' },
    { bg: 'amber-50', fg: 'amber-900', minRatio: 4.5, description: 'Teks status WARN', type: 'text' },
    { bg: 'amber-50', fg: 'amber-700', minRatio: 4.5, description: 'Ikon status WARN', type: 'text' },
    { bg: 'stone-200', fg: 'amber-700', minRatio: 3.0, description: 'Isian bar WARN', type: 'ui' },
    { bg: 'rose-50', fg: 'rose-800', minRatio: 4.5, description: 'Teks status EXCEEDED', type: 'text' },
    { bg: 'rose-50', fg: 'rose-700', minRatio: 4.5, description: 'Ikon status EXCEEDED', type: 'text' },
    { bg: 'white', fg: 'rose-800', minRatio: 4.5, description: 'Pesan galat, teks tombol bahaya', type: 'text' },
    { bg: 'white', fg: 'rose-700', minRatio: 3.0, description: 'Border input galat, border tombol bahaya', type: 'ui' },
  ];

  PAIRS.forEach(({ bg, fg, minRatio, description, type }) => {
    it(`verifies contrast for ${bg} vs ${fg} (${description})`, () => {
      const bgHex = PALETTE[bg];
      const fgHex = PALETTE[fg];
      expect(bgHex).toBeDefined();
      expect(fgHex).toBeDefined();

      if (bgHex !== undefined && fgHex !== undefined) {
        const ratio = contrastRatio(bgHex, fgHex);
        if (type === 'forbidden') {
          expect(ratio).toBeLessThan(4.5);
        } else {
          expect(ratio).toBeGreaterThanOrEqual(minRatio);
        }
      }
    });
  });
});
