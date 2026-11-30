import type { MinimalStorage } from '../state/persistence';

export function getBrowserStorage(): MinimalStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}
