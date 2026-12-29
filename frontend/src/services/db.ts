import { create } from 'zustand';
import { useEffect, useRef, useState, useCallback } from 'react';

/** Global data revision. Every mutation bumps it so mounted queries refetch (cross-role "real-time" UI). */
export const useDataVersion = create<{ version: number; bump: () => void }>((set) => ({
  version: 0,
  bump: () => set((s) => ({ version: s.version + 1 })),
}));
export const bump = () => useDataVersion.getState().bump();

export const delay = (ms = 220) => new Promise<void>((r) => setTimeout(r, ms + Math.random() * 120));
export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

const PREFIX = 'nts-db:';

function read<T>(key: string, seed: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) return JSON.parse(raw) as T;
  } catch { /* ignore corrupt storage */ }
  return JSON.parse(JSON.stringify(seed)) as T;
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* quota */ }
}

export interface Collection<T extends { id: string }> {
  all(): T[];
  get(id: string): T | undefined;
  upsert(item: T): T;
  patch(id: string, p: Partial<T>): T | undefined;
  remove(id: string): void;
  replace(list: T[]): void;
  reset(): void;
}

/** localStorage-backed table seeded from /src/mocks. */
export function collection<T extends { id: string }>(key: string, seed: T[]): Collection<T> {
  let cache = read<T[]>(key, seed);
  const save = () => { write(key, cache); bump(); };
  return {
    all: () => cache,
    get: (id) => cache.find((x) => x.id === id),
    upsert(item) {
      const i = cache.findIndex((x) => x.id === item.id);
      cache = i >= 0 ? cache.map((x, k) => (k === i ? item : x)) : [item, ...cache];
      save();
      return item;
    },
    patch(id, p) {
      const cur = cache.find((x) => x.id === id);
      if (!cur) return undefined;
      const next = { ...cur, ...p };
      cache = cache.map((x) => (x.id === id ? next : x));
      save();
      return next;
    },
    remove(id) { cache = cache.filter((x) => x.id !== id); save(); },
    replace(list) { cache = list; save(); },
    reset() { cache = JSON.parse(JSON.stringify(seed)); save(); },
  };
}

/** localStorage-backed single value (settings, policies). */
export function kv<T>(key: string, seed: T) {
  let cache = read<T>('kv-' + key, seed);
  return {
    get: () => cache,
    set(v: T) { cache = v; write('kv-' + key, v); bump(); },
  };
}

export interface QueryState<T> { data: T | undefined; loading: boolean; error: string | null; reload: () => void }

/**
 * Async data hook for service calls. Refetches when deps change OR when any mutation bumps the data version.
 * Shows `loading` only on first load / dep change (no skeleton flash on background refreshes).
 */
export function useQuery<T>(fn: () => Promise<T>, deps: unknown[] = [], opts: { live?: boolean } = {}): QueryState<T> {
  const live = opts.live ?? true;
  const version = useDataVersion((s) => (live ? s.version : 0));
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const depKey = JSON.stringify(deps);
  const lastDep = useRef<string>();

  useEffect(() => {
    let cancelled = false;
    if (lastDep.current !== depKey) { setLoading(true); lastDep.current = depKey; }
    fnRef.current()
      .then((d) => { if (!cancelled) { setData(d); setError(null); setLoading(false); } })
      .catch((e: unknown) => { if (!cancelled) { setError(e instanceof Error ? e.message : 'Something went wrong'); setLoading(false); } });
    return () => { cancelled = true; };
  }, [depKey, version, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, loading, error, reload };
}
