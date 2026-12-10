import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'admin-ui:favorites';
const DEFAULT_FAVORITES = ['/products', '/orders', '/members'];

type Listener = () => void;
const listeners = new Set<Listener>();

function read(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw == null) return DEFAULT_FAVORITES;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : DEFAULT_FAVORITES;
  } catch {
    return DEFAULT_FAVORITES;
  }
}

let snapshot = read();

function write(next: string[]) {
  snapshot = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* 保存できなくても画面は動かす */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: Listener) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** お気に入り（パスの配列）。localStorage に保存する。 */
export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, () => snapshot);
  const toggle = useCallback((path: string) => {
    write(snapshot.includes(path) ? snapshot.filter((p) => p !== path) : [...snapshot, path]);
  }, []);
  return { favorites, toggle };
}
