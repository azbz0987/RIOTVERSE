import { ArrowLeft, Heart } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { DifficultyMeter } from '@/components/ui/DifficultyMeter';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCollection } from '@/features/collection/CollectionProvider';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getChampion } from '@/lib/champions';
import { splashArt } from '@/lib/ddragon';
import { ROLE_LABEL } from '@/types/champion';

/**
 * TEMPORARY detail screen (STEP 04).
 * Proves that card → /champions/:id routing works; the full detail page
 * (story, skills, skins) replaces this in the next step.
 */
export function ChampionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const champion = getChampion(id);
  const { isFavorite, toggleFavorite } = useCollection();
  useDocumentTitle(champion?.name ?? '챔피언을 찾을 수 없음');

  // Back to the list, keeping its search / filter query when we came from there.
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/champions'));

  if (!champion) {
    return (
      <div className="container-page py-section">
        <EmptyState
          title="챔피언을 찾을 수 없어요"
          description={`'${id}'에 해당하는 챔피언이 없습니다. 주소를 확인하거나 목록에서 다시 찾아 주세요.`}
          action={<ButtonLink to="/champions" size="sm">챔피언 목록으로</ButtonLink>}
        />
      </div>
    );
  }

  const saved = isFavorite(champion.id);

  return (
    <section className="relative isolate min-h-[calc(100svh-var(--header-height))] overflow-hidden">
      <img
        src={splashArt(champion.id)}
        alt=""
        className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center] opacity-60"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-scrim-left" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-scrim-bottom" />

      <div className="container-page flex min-h-[inherit] flex-col justify-end gap-8 py-14 md:py-20">
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft />} onClick={goBack} className="self-start">
          챔피언 목록
        </Button>

        <div className="max-w-2xl space-y-4">
          <p className="eyebrow">{champion.title}</p>
          <h1 className="font-display text-display-xl uppercase text-text">{champion.name}</h1>
          <div className="flex flex-wrap items-center gap-3">
            {champion.roles.map((r) => (
              <span
                key={r}
                className="rounded-sm border border-primary/40 bg-bg/50 px-2.5 py-1 font-data text-xs font-semibold tracking-wider text-primary"
              >
                {ROLE_LABEL[r]}
              </span>
            ))}
            <DifficultyMeter level={champion.difficulty} showLabel />
          </div>
          <p className="text-body text-text-secondary">상세 페이지(스토리·스킬·스킨)는 다음 단계에서 준비 중입니다.</p>
        </div>

        <Button
          variant={saved ? 'secondary' : 'primary'}
          leftIcon={<Heart className={saved ? 'fill-current' : undefined} />}
          aria-pressed={saved}
          onClick={() => toggleFavorite(champion.id)}
          className="self-start"
        >
          {saved ? '즐겨찾기 해제' : '즐겨찾기 추가'}
        </Button>
      </div>
    </section>
  );
}
