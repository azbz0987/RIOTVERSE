import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageLoader } from '@/components/ui/Loading';
import { AbilitiesSection } from '@/features/champion-detail/AbilitiesSection';
import { DetailHero } from '@/features/champion-detail/DetailHero';
import { OverviewSection } from '@/features/champion-detail/OverviewSection';
import { RelatedChampions } from '@/features/champion-detail/RelatedChampions';
import { SkinGallery } from '@/features/champion-detail/SkinGallery';
import { useChampionDetail } from '@/features/champions/useChampionDetail';
import { useCollection } from '@/features/collection/CollectionProvider';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { DATA_VERSION } from '@/lib/champions';
import type { ChampionDetail } from '@/types/champion';

/**
 * CHAMPION DETAIL — one template for every champion.
 * /champions/:id loads src/data/champions/<id>.json and renders the same sections.
 */
export function ChampionDetailPage() {
  const { id = '' } = useParams();
  const state = useChampionDetail(id);
  useDocumentTitle(state.status === 'ready' ? state.champion.name : undefined);

  // Canonical lowercase URL: /champions/Ahri → /champions/ahri
  if (id !== id.toLowerCase()) return <Navigate to={`/champions/${id.toLowerCase()}`} replace />;

  if (state.status === 'loading') return <PageLoader label="챔피언 정보를 불러오는 중" />;

  if (state.status === 'not-found' || state.status === 'error') {
    const notFound = state.status === 'not-found';
    return (
      <div className="container-page py-section">
        <EmptyState
          title={notFound ? '챔피언을 찾을 수 없어요' : '정보를 불러오지 못했어요'}
          description={
            notFound
              ? `'${id}'에 해당하는 챔피언이 없습니다. 주소를 확인하거나 목록에서 다시 찾아 주세요.`
              : '네트워크 상태를 확인한 뒤 다시 시도해 주세요.'
          }
          action={
            notFound ? (
              <ButtonLink to="/champions" size="sm">
                챔피언 목록으로
              </ButtonLink>
            ) : (
              <Button size="sm" leftIcon={<RotateCcw />} onClick={() => window.location.reload()}>
                다시 시도
              </Button>
            )
          }
        />
      </div>
    );
  }

  // key: moving to another champion resets the selected skin and ability.
  return <ChampionDetailView key={state.champion.id} champion={state.champion} />;
}

function ChampionDetailView({ champion }: { champion: ChampionDetail }) {
  const [skinIndex, setSkinIndex] = useState(0);
  const { isFavorite, toggleFavorite } = useCollection();
  const skin = champion.skins[skinIndex] ?? champion.skins[0];

  return (
    <article>
      {skin && (
        <DetailHero
          champion={champion}
          skin={skin}
          isFavorite={isFavorite(champion.id)}
          onToggleFavorite={() => toggleFavorite(champion.id)}
        />
      )}
      <OverviewSection champion={champion} />
      <AbilitiesSection champion={champion} />
      {champion.skins.length > 0 && <SkinGallery champion={champion} selected={skinIndex} onSelect={setSkinIndex} />}
      <RelatedChampions champion={champion} />
      <p className="container-page pb-10 pt-2 text-caption text-text-muted">
        챔피언·스킬·스킨 데이터: Riot Games Data Dragon <span className="text-data">{DATA_VERSION}</span>
      </p>
    </article>
  );
}
