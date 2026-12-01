import { ArrowRight, Layers, RotateCcw, Swords, X } from 'lucide-react';
import { useCallback, useDeferredValue, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchBar } from '@/components/ui/SearchBar';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { Select } from '@/components/ui/Select';
import { SkinCard } from '@/features/skins/SkinCard';
import { SkinModal } from '@/features/skins/SkinModal';
import { ThemeShowcase } from '@/features/skins/ThemeShowcase';
import { useSkinFilters } from '@/features/skins/useSkinFilters';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { championPath, getChampion } from '@/lib/champions';
import { SKINS, SKIN_CHAMPIONS, THEMES, THEMES_BY_NAME, filterSkins, getTheme } from '@/lib/skins';
import type { SkinEntry } from '@/types/skin';

/** Cards rendered per "더 보기" step — keeps the first paint light with ~2,000 skins. */
const PAGE_SIZE = 24;

const championOptions = [
  { value: '', label: `모든 챔피언 (${SKIN_CHAMPIONS.length})` },
  ...SKIN_CHAMPIONS.map((c) => ({ value: c.id.toLowerCase(), label: `${c.name} (${c.count})` })),
];

const themeOptions = [
  { value: '', label: `모든 테마 (${THEMES.length})` },
  ...THEMES_BY_NAME.map((t) => ({ value: String(t.id), label: `${t.name} (${t.count})` })),
];

export function SkinsPage() {
  useDocumentTitle('Skins');
  const { filters, setQuery, setChampion, setTheme, reset, isFiltered } = useSkinFilters();
  const deferredQuery = useDeferredValue(filters.query);
  const resultsRef = useRef<HTMLDivElement>(null);

  const { champion, theme } = filters;
  const results = useMemo(
    () => filterSkins({ query: deferredQuery, champion, theme }),
    [deferredQuery, champion, theme],
  );

  // Visible count resets whenever the filters change.
  const filterKey = `${deferredQuery}|${filters.champion}|${filters.theme}`;
  const [paging, setPaging] = useState({ key: filterKey, visible: PAGE_SIZE });
  const visible = paging.key === filterKey ? paging.visible : PAGE_SIZE;
  const shown = results.slice(0, visible);

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const openSkin = useCallback((skin: SkinEntry) => setOpenIndex(results.indexOf(skin)), [results]);
  const closeModal = useCallback(() => setOpenIndex(null), []);

  const activeTheme = getTheme(filters.theme);
  const activeChampion = getChampion(filters.champion);

  const scrollToResults = () =>
    requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));

  const chooseTheme = (id: number) => {
    setTheme(id === filters.theme ? null : id);
    scrollToResults();
  };

  return (
    <div className="pb-section">
      {/* Title */}
      <header className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--color-accent)/0.10),transparent_60%)]"
        />
        <div className="container-page relative py-14 md:py-20">
          <SectionTitle
            as="h1"
            size="lg"
            eyebrow="Skin Gallery"
            title="Skins"
            description={`${SKINS.length.toLocaleString('ko-KR')}종의 스킨으로 다시 태어난 챔피언들. 테마로 세계를 고르고, 챔피언으로 좁히고, 마음에 드는 장면을 크게 감상해 보세요.`}
          />
        </div>
      </header>

      {/* Theme intro */}
      <section aria-label="스킨 테마 소개" className="container-page pt-12 md:pt-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Featured Themes</p>
            <h2 className="mt-2 font-display text-display-sm uppercase text-text">Skin Themes</h2>
            <p className="mt-2 text-body-sm text-text-secondary">
              같은 세계관과 콘셉트로 묶인 스킨 라인이에요. 카드를 누르면 그 테마만 모아 볼 수 있어요.
            </p>
          </div>
        </div>
        <ThemeShowcase activeTheme={filters.theme} onSelect={chooseTheme} />
      </section>

      {/* Toolbar */}
      <div
        ref={resultsRef}
        className="mt-10 scroll-mt-header border-y border-border bg-bg/85 backdrop-blur-xl md:sticky md:top-header md:z-10"
      >
        <div className="container-page grid gap-3 py-4 md:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_1fr_1fr]">
          <SearchBar
            value={filters.query}
            onChange={setQuery}
            placeholder="스킨, 챔피언, 테마 이름 검색"
            label="스킨 검색"
            resultCount={results.length}
            className="md:col-span-2 lg:col-span-1"
          />
          <Select
            label="챔피언별 필터"
            value={filters.champion}
            onChange={setChampion}
            options={championOptions}
            icon={<Swords />}
          />
          <Select
            label="테마별 필터"
            value={filters.theme == null ? '' : String(filters.theme)}
            onChange={(v) => setTheme(v ? Number(v) : null)}
            options={themeOptions}
            icon={<Layers />}
          />
        </div>
      </div>

      {/* Results */}
      <section aria-label="스킨 목록" className="container-page pt-6 md:pt-8">
        {/* Active theme / champion summary */}
        {(activeTheme || activeChampion) && (
          <div className="mb-6 flex flex-col gap-4 rounded-lg border border-border bg-surface/60 p-5 md:flex-row md:items-start md:justify-between">
            <div className="min-w-0 space-y-2">
              {activeTheme && (
                <>
                  <p className="eyebrow">Theme</p>
                  <p className="text-heading-md text-text">{activeTheme.name}</p>
                  {activeTheme.description && (
                    <p className="max-w-3xl text-body-sm text-text-secondary">{activeTheme.description}</p>
                  )}
                </>
              )}
              {activeChampion && (
                <p className="text-body-sm text-text-secondary">
                  챔피언 <span className="text-text">{activeChampion.name}</span>
                  <Link
                    to={championPath(activeChampion.id)}
                    className="ml-3 inline-flex items-center gap-1 text-accent hover:text-accent-hover"
                  >
                    상세 보기 <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </p>
              )}
            </div>
            <div className="flex shrink-0 gap-2">
              {activeTheme && (
                <Button variant="ghost" size="sm" leftIcon={<X />} onClick={() => setTheme(null)}>
                  테마 해제
                </Button>
              )}
              {activeChampion && (
                <Button variant="ghost" size="sm" leftIcon={<X />} onClick={() => setChampion('')}>
                  챔피언 해제
                </Button>
              )}
            </div>
          </div>
        )}

        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-body-sm text-text-secondary">
            <span className="text-data font-semibold text-text">{results.length.toLocaleString('ko-KR')}</span>개의 스킨
          </p>
          {isFiltered && (
            <Button variant="ghost" size="sm" leftIcon={<RotateCcw />} onClick={reset}>
              전체 초기화
            </Button>
          )}
        </div>

        {results.length > 0 ? (
          <>
            <ul className="grid-skins">
              {shown.map((skin, i) => (
                <li key={skin.id}>
                  <SkinCard
                    skin={skin}
                    themeName={getTheme(skin.themes[0])?.name}
                    onOpen={openSkin}
                    priority={i < 8}
                  />
                </li>
              ))}
            </ul>

            {visible < results.length && (
              <div className="mt-10 flex flex-col items-center gap-3">
                <p className="text-data text-caption text-text-muted">
                  {shown.length.toLocaleString('ko-KR')} / {results.length.toLocaleString('ko-KR')}
                </p>
                <Button
                  variant="secondary"
                  onClick={() => setPaging({ key: filterKey, visible: visible + PAGE_SIZE })}
                >
                  스킨 더 보기
                </Button>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title="조건에 맞는 스킨이 없어요"
            description="검색어를 바꾸거나 챔피언·테마 필터를 해제해 보세요."
            action={
              <Button variant="secondary" size="sm" leftIcon={<RotateCcw />} onClick={reset}>
                전체 초기화
              </Button>
            }
          />
        )}

        <p className="mt-12 text-caption text-text-muted">
          스킨 이미지: Riot Games Data Dragon · 스킨 테마: Community Dragon(게임 클라이언트 데이터). 크로마는 별도 이미지가
          없어 제외했어요.
        </p>
      </section>

      <SkinModal
        skins={results}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={closeModal}
        onSelectTheme={(id) => {
          setOpenIndex(null);
          setTheme(id);
          scrollToResults();
        }}
      />
    </div>
  );
}
