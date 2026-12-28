import { useSyncExternalStore } from 'react';

let request: number | null = null; // 0 Resume, 1 Portfolio, 2 About Me
const listeners = new Set<() => void>();

export function requestMerchant(next: number | null) {
  request = next;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useMerchantRequest = () =>
  useSyncExternalStore(subscribe, () => request, () => null);