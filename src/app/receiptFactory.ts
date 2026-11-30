let fallbackCounter = 0;

export function createBrowserReceiptId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return 'RCPT-' + crypto.randomUUID();
  }
  fallbackCounter += 1;
  return 'RCPT-' + Date.now().toString(36) + '-' + fallbackCounter.toString(36);
}

export function createBrowserPaidAtIso(): string {
  return new Date().toISOString();
}
