import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SORT_OPTIONS, type RoleFilter, type SortKey } from '@/lib/champions';
import { ROLES } from '@/types/champion';

const isRole = (v: string | null): v is RoleFilter => v === 'all' || ROLES.includes(v as never);
const isSort = (v: string | null): v is SortKey => SORT_OPTIONS.some((o) => o.value === v);

/**
 * Search / position / sort state stored in the URL query
 * (?q=아리&role=mid&sort=difficulty-asc), so filters survive refresh,
 * can be shared as a link, and come back when returning from a detail page.
 */
export function useChampionFilters() {
  const [params, setParams] = useSearchParams();

  const query = params.get('q') ?? '';
  const roleParam = params.get('role');
  const sortParam = params.get('sort');
  const role: RoleFilter = isRole(roleParam) ? roleParam : 'all';
  const sort: SortKey = isSort(sortParam) ? sortParam : 'name';

  const set = useCallback(
    (key: 'q' | 'role' | 'sort', value: string, defaultValue: string) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value === defaultValue) next.delete(key);
          else next.set(key, value);
          return next;
        },
        { replace: true }, // typing should not flood the history stack
      );
    },
    [setParams],
  );

  const setQuery = useCallback((v: string) => set('q', v, ''), [set]);
  const setRole = useCallback((v: RoleFilter) => set('role', v, 'all'), [set]);
  const setSort = useCallback((v: SortKey) => set('sort', v, 'name'), [set]);
  const reset = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);

  return {
    query,
    role,
    sort,
    setQuery,
    setRole,
    setSort,
    reset,
    isFiltered: query.trim() !== '' || role !== 'all',
  };
}
