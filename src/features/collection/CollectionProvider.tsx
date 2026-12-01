import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/**
 * Favorites ("MY COLLECTION") stored in LocalStorage.
 * Schema is versioned so later steps (e.g. saved skins) can migrate it.
 */
const STORAGE_KEY = 'riotverse:collection:v1';

interface SavedItem {
  id: string;
  addedAt: number;
}

interface CollectionState {
  version: 1;
  champions: SavedItem[];
}

const EMPTY: CollectionState = { version: 1, champions: [] };

function isValid(value: unknown): value is CollectionState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<CollectionState>;
  return (
    v.version === 1 &&
    Array.isArray(v.champions) &&
    v.champions.every((c) => typeof c?.id === 'string' && typeof c?.addedAt === 'number')
  );
}

function read(): CollectionState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : EMPTY; // corrupted or old data → start fresh
  } catch {
    return EMPTY; // private mode / blocked storage
  }
}

function write(state: CollectionState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
}

interface CollectionContextValue {
  championIds: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
  count: number;
}

const CollectionContext = createContext<CollectionContextValue | null>(null);

export function CollectionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CollectionState>(read);

  // Keep several open tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setState(read());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const update = useCallback((next: (prev: CollectionState) => CollectionState) => {
    setState((prev) => {
      const value = next(prev);
      write(value);
      return value;
    });
  }, []);

  const toggleFavorite = useCallback(
    (id: string) =>
      update((prev) => ({
        ...prev,
        champions: prev.champions.some((c) => c.id === id)
          ? prev.champions.filter((c) => c.id !== id)
          : [...prev.champions, { id, addedAt: Date.now() }],
      })),
    [update],
  );

  const removeFavorite = useCallback(
    (id: string) => update((prev) => ({ ...prev, champions: prev.champions.filter((c) => c.id !== id) })),
    [update],
  );

  const value = useMemo<CollectionContextValue>(() => {
    const ids = new Set(state.champions.map((c) => c.id));
    return {
      championIds: state.champions.map((c) => c.id),
      isFavorite: (id) => ids.has(id),
      toggleFavorite,
      removeFavorite,
      count: ids.size,
    };
  }, [state, toggleFavorite, removeFavorite]);

  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection() {
  const ctx = useContext(CollectionContext);
  if (!ctx) throw new Error('useCollection must be used inside <CollectionProvider>');
  return ctx;
}
