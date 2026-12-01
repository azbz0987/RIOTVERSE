import { ArrowRight } from 'lucide-react';
import { ChampionCard } from '@/components/champion/ChampionCard';
import { ButtonLink } from '@/components/ui/Button';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { useCollection } from '@/features/collection/CollectionProvider';
import { getRelatedChampions } from '@/lib/champions';
import { withJosa } from '@/lib/josa';
import { ROLE_LABEL, type Champion } from '@/types/champion';

/** Same main position + shared class tags. Each card links to its own detail page. */
export function RelatedChampions({ champion }: { champion: Champion }) {
  const related = getRelatedChampions(champion, 5);
  const { isFavorite, toggleFavorite } = useCollection();
  const mainRole = champion.roles[0];

  if (related.length === 0 || !mainRole) return null;

  return (
    <section aria-label="다른 챔피언 추천" className="border-t border-border bg-bg-deep/60">
      <div className="container-page section">
        <SectionTitle
          eyebrow="04 — Explore"
          title="You May Also Like"
          description={`${ROLE_LABEL[mainRole]} 포지션에서 ${withJosa(champion.name, '와', '과')} 같은 유형을 가진 챔피언이에요.`}
          action={
            <ButtonLink to={`/champions?role=${mainRole}`} variant="ghost" rightIcon={<ArrowRight />}>
              {ROLE_LABEL[mainRole]} 전체 보기
            </ButtonLink>
          }
        />
        <ul className="grid-cards mt-10">
          {related.map((c) => (
            <li key={c.id}>
              <ChampionCard champion={c} isFavorite={isFavorite(c.id)} onToggleFavorite={toggleFavorite} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
