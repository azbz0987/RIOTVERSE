import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Heart, Images } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { DifficultyMeter } from '@/components/ui/DifficultyMeter';
import { EASE_CINEMATIC } from '@/components/motion/tokens';
import { splashArt } from '@/lib/ddragon';
import { cn } from '@/lib/cn';
import { ROLE_LABEL, TAG_LABEL, type ChampionDetail, type Skin } from '@/types/champion';

interface DetailHeroProps {
  champion: ChampionDetail;
  skin: Skin;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

/** Full-bleed splash hero. The art cross-fades when another skin is chosen below. */
export function DetailHero({ champion, skin, isFavorite, onToggleFavorite }: DetailHeroProps) {
  const navigate = useNavigate();
  // Back to the list, keeping its search / filter query when we came from there.
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/champions'));

  return (
    <section
      aria-label={`${champion.name} 소개`}
      className="relative isolate -mt-header flex min-h-[86svh] items-end overflow-hidden md:min-h-[92svh]"
    >
      {/* Art */}
      <AnimatePresence initial={false}>
        <motion.img
          key={skin.num}
          src={splashArt(champion.id, skin.num)}
          alt={`${skin.name} 스플래시 아트`}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: EASE_CINEMATIC }}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[65%_20%] md:object-[center_20%]"
        />
      </AnimatePresence>
      <div aria-hidden className="absolute inset-0 -z-10 bg-scrim-left opacity-90" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-bg/70 via-transparent to-bg" />

      <div className="container-page relative pb-14 pt-[calc(var(--header-height)+2rem)] md:pb-20">
        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft />} onClick={goBack} className="-ml-3 mb-8">
          Champions
        </Button>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE_CINEMATIC }}
          className="max-w-3xl"
        >
          <p className="eyebrow mb-3">{champion.title}</p>
          <h1 className="font-display text-display-xl uppercase text-text drop-shadow-[0_4px_24px_rgb(0_0_0/0.6)]">
            {champion.name}
          </h1>
          <p className="mt-2 font-display text-sm uppercase tracking-[0.3em] text-text-secondary">{champion.id}</p>

          <dl className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center gap-2">
              <dt className="sr-only">포지션</dt>
              {champion.roles.map((r) => (
                <dd
                  key={r}
                  className="rounded-sm border border-primary/50 bg-bg/50 px-2.5 py-1 font-data text-xs font-semibold tracking-wider text-primary backdrop-blur-sm"
                >
                  {ROLE_LABEL[r]}
                </dd>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <dt className="text-caption text-text-muted">난이도</dt>
              <dd>
                <DifficultyMeter level={champion.difficulty} showLabel />
              </dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="text-caption text-text-muted">유형</dt>
              <dd className="text-body-sm text-text-secondary">{champion.tags.map((t) => TAG_LABEL[t] ?? t).join(' · ')}</dd>
            </div>
          </dl>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button
              variant={isFavorite ? 'secondary' : 'primary'}
              leftIcon={<Heart className={cn(isFavorite && 'fill-current')} />}
              aria-pressed={isFavorite}
              onClick={onToggleFavorite}
            >
              {isFavorite ? '즐겨찾기 해제' : '즐겨찾기'}
            </Button>
            {champion.skins.length > 1 && (
              <a
                href="#skins"
                className="inline-flex h-11 items-center gap-2 px-4 font-display text-sm font-semibold uppercase tracking-[0.14em] text-text-secondary transition-colors hover:text-primary"
              >
                <Images className="h-4 w-4" /> 스킨 {champion.skins.length}종
              </a>
            )}
          </div>
        </motion.div>
      </div>

      {/* Current skin caption */}
      <p className="absolute bottom-5 right-gutter hidden text-caption text-text-secondary md:block" aria-live="polite">
        <span className="text-text-muted">스킨 · </span>
        {skin.name}
      </p>
    </section>
  );
}
