export type RandomSource = () => number;

export function generateReceiptId(random: RandomSource = Math.random): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let body = '';
  for (let i = 0; i < 8; i += 1) {
    const idx = Math.floor(random() * chars.length);
    body += chars.charAt(idx);
  }
  return 'RCP-' + body;
}
