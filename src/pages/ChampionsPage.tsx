import { ArrowUpDown, RotateCcw } from 'lucide-react';
import { useDeferredValue, useMemo } from 'react';
import { ChampionCard } from '@/components/champion/ChampionCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { FilterTab, type FilterOption } from '@/components/ui/FilterTab';
import { SearchBar } from '@/components/ui/SearchBar';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Select } from '@/components/ui/Select';
import { useCollection } from '@/features/collection/CollectionProvider';
import { useChampionFilters } from '@/features/champions/useChampionFilters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { CHAMPIONS, DATA_VERSION, SORT_OPTIONS, countByRole, queryChampions, type RoleFilter } from '@/lib/champions';
import { ROLES, ROLE_LABEL } from '@/types/champion';

/** Cards in the first rows load eagerly; the rest lazy-load as you scroll. */
const EAGER_CARDS = 10;

export function ChampionsPage() {
  useDocumentTitle('Champions');
  const { query, role, sort, setQuery, setRole, setSort, reset, isFiltered } = useChampionFilters();
  const { isFavorite, toggleFavorite } = useCollection();

  // Keep typing responsive: the grid re-renders with the deferred value.
  const deferredQuery = useDeferredValue(query);

  const results = useMemo(
    () => queryChampions(CHAMPIONS, { query: deferredQuery, role, sort }),
    [deferredQuery, role, sort],
  );

  const roleOptions = useMemo<FilterOption<RoleFilter>[]>(() => {
    const counts = countByRole(CHAMPIONS, deferredQuery);
    return [
      { value: 'all', label: 'ALL', count: counts.all },
      ...ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r], count: counts[r] })),
    ];
  }, [deferredQuery]);

  return (
    <div className="pb-section">
      {/* Title */}
      <header className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--color-primary)/0.12),transparent_60%)]"
        />
        <div className="container-page relative py-14 md:py-20">
          <SectionTitle
            as="h1"
            size="lg"
            eyebrow="Runeterra Roster"
            title="Champions"
            description={`룬테라의 운명을 쥔 ${CHAMPIONS.length}명의 챔피언을 만나 보세요. 이름으로 찾고, 포지션으로 고르고, 난이도로 나만의 다음 챔피언을 정해 보세요.`}
          />
        </div>
      </header>

      {/* Toolbar: sticky on tablet and up so filters stay reachable while scrolling */}
      <div className="border-b border-border bg-bg/85 backdrop-blur-xl md:sticky md:top-header md:z-10">
        <div className="container-page flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:gap-4">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="챔피언 이름, 칭호, 초성 검색"
            label="챔피언 검색"
            resultCount={results.length}
            className="lg:max-w-xs xl:max-w-sm"
          />
          <FilterTab label="포지션 필터" options={roleOptions} value={role} onChange={setRole} />
        </div>
      </div>

      {/* Results */}
      <section aria-label="챔피언 목록" className="container-page pt-6 md:pt-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-1">
            <p className="whitespace-nowrap text-body-sm text-text-secondary">
              <span className="text-data font-semibold text-text">{results.length}</span>명의 챔피언
            </p>
            {isFiltered && (
              <Button variant="ghost" size="sm" leftIcon={<RotateCcw />} onClick={reset} className="px-2.5">
                초기화
              </Button>
            )}
          </div>
          <Select
            label="정렬"
            value={sort}
            onChange={setSort}
            options={SORT_OPTIONS}
            icon={<ArrowUpDown />}
            className="w-[9.75rem] shrink-0 md:w-44"
          />
        </div>

        {results.length > 0 ? (
          <ul className="grid-cards">
            {results.map((champion, i) => (
              <li key={champion.id}>
                <ChampionCard
                  champion={champion}
                  priority={i < EAGER_CARDS}
                  isFavorite={isFavorite(champion.id)}
                  onToggleFavorite={toggleFavorite}
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="조건에 맞는 챔피언이 없어요"
            description="검색어를 바꾸거나 포지션 필터를 초기화해 보세요."
            action={
              <Button variant="secondary" size="sm" leftIcon={<RotateCcw />} onClick={reset}>
                필터 초기화
              </Button>
            }
          />
        )}

        <p className="mt-10 text-caption text-text-muted">
          챔피언 데이터: Riot Games Data Dragon <span className="text-data">{DATA_VERSION}</span> · 포지션은 RIOTVERSE가
          정리한 주 포지션 기준
        </p>
      </section>
    </div>
  );
}
