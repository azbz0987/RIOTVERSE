import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { EASE_CINEMATIC } from '@/components/motion/tokens';
import { cn } from '@/lib/cn';
import { loadingArt, splashArt } from '@/lib/ddragon';
import type { ChampionDetail } from '@/types/champion';

interface SkinGalleryProps {
  champion: ChampionDetail;
  selected: number;
  onSelect: (index: number) => void;
}

/** Large stage + thumbnail strip. The choice also changes the hero art at the top. */
export function SkinGallery({ champion, selected, onSelect }: SkinGalleryProps) {
  const { skins } = champion;
  const stripRef = useRef<HTMLUListElement>(null);
  const skin = skins[selected] ?? skins[0]!;
  const go = (delta: number) => onSelect((selected + delta + skins.length) % skins.length);

  // Keep the selected thumbnail visible in the horizontal strip (horizontal scroll only).
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = strip?.children[selected] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2, behavior: 'smooth' });
  }, [selected]);

  return (
    <section id="skins" aria-label="스킨" className="container-page section scroll-mt-header">
      <SectionTitle
        eyebrow="03 — Skins"
        title="Skin Gallery"
        description={`${champion.name}의 스킨 ${skins.length}종. 선택한 스킨은 페이지 상단 이미지에도 적용돼요.`}
      />

      {/* Stage */}
      <div
        className="relative mt-10 aspect-[1215/717] overflow-hidden rounded-lg border border-border bg-surface"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1);
          if (e.key === 'ArrowLeft') go(-1);
        }}
      >
        <AnimatePresence initial={false}>
          <motion.img
            key={skin.num}
            src={splashArt(champion.id, skin.num)}
            alt={`${skin.name} 스플래시 아트`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_CINEMATIC }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-scrim-bottom" />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 md:p-7">
          <div aria-live="polite">
            <p className="text-data text-caption text-primary">
              {String(selected + 1).padStart(2, '0')} / {String(skins.length).padStart(2, '0')}
            </p>
            <p className="mt-1 text-heading-md text-text md:text-heading-lg">{skin.name}</p>
            {skin.hasChromas && <p className="mt-1 text-caption text-text-secondary">크로마 있음</p>}
          </div>
          {skins.length > 1 && (
            <div className="flex gap-2">
              {[
                { d: -1, label: '이전 스킨', Icon: ChevronLeft },
                { d: 1, label: '다음 스킨', Icon: ChevronRight },
              ].map(({ d, label, Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => go(d)}
                  aria-label={label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-text/20 bg-bg/60 text-text backdrop-blur-md transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon className="h-5 w-5" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Thumbnails */}
      {skins.length > 1 && (
        <ul
          ref={stripRef}
          aria-label="스킨 선택"
          className="relative -mx-gutter mt-4 flex gap-3 overflow-x-auto px-gutter pb-2 [scrollbar-width:thin]"
        >
          {skins.map((s, i) => {
            const active = i === selected;
            return (
              <li key={s.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onSelect(i)}
                  aria-pressed={active}
                  aria-label={s.name}
                  title={s.name}
                  className={cn(
                    'relative block w-20 overflow-hidden rounded-md border-2 transition-[border-color,opacity,box-shadow] duration-base md:w-24',
                    active
                      ? 'border-primary shadow-glow-primary'
                      : 'border-transparent opacity-55 hover:border-primary/50 hover:opacity-100',
                  )}
                >
                  <img
                    src={loadingArt(champion.id, s.num)}
                    alt=""
                    width={308}
                    height={560}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      // A few skins have splash art but no loading art: fall back to the splash.
                      const img = e.currentTarget;
                      if (!img.dataset.fallback) {
                        img.dataset.fallback = '1';
                        img.src = splashArt(champion.id, s.num);
                      }
                    }}
                    className="aspect-[11/20] h-auto w-full object-cover"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
