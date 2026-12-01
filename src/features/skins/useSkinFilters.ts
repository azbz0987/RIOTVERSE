import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getChampion } from '@/lib/champions';
import { getTheme, type SkinFilters } from '@/lib/skins';

/**
 * SKINS filter state in the URL (?q=&champion=ahri&theme=23),
 * so a filtered gallery can be refreshed, shared and returned to.
 */
export function useSkinFilters() {
  const [params, setParams] = useSearchParams();

  const query = params.get('q') ?? '';
  const championParam = (params.get('champion') ?? '').toLowerCase();
  const champion = getChampion(championParam) ? championParam : '';
  const themeParam = Number(params.get('theme'));
  const theme = getTheme(themeParam) ? themeParam : null;

  const set = useCallback(
    (key: 'q' | 'champion' | 'theme', value: string) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );

  const filters: SkinFilters = { query, champion, theme };

  return {
    filters,
    setQuery: useCallback((v: string) => set('q', v), [set]),
    setChampion: useCallback((v: string) => set('champion', v), [set]),
    setTheme: useCallback((v: number | null) => set('theme', v == null ? '' : String(v)), [set]),
    reset: useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]),
    isFiltered: query.trim() !== '' || champion !== '' || theme != null,
  };
}
