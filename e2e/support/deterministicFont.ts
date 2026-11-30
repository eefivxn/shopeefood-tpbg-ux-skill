import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function injectDeterministicFont(page: Page): Promise<void> {
  const fontPath = path.resolve(__dirname, '../fixtures/fonts/deterministic.ttf');
  const fontBuffer = fs.readFileSync(fontPath);

  await page.route('**/fonts/deterministic.ttf', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'font/ttf',
      body: fontBuffer,
    });
  });

  await page.addStyleTag({
    content: `
      @font-face {
        font-family: 'DeterministicFont';
        src: url('/fonts/deterministic.ttf') format('truetype');
        font-weight: 100 900;
        font-style: normal;
        font-display: block;
      }
      *, *::before, *::after {
        font-family: 'DeterministicFont', sans-serif !important;
      }
    `,
  });
}
