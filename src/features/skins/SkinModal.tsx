import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect } from 'react';
import { ButtonLink } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EASE_CINEMATIC } from '@/components/motion/tokens';
import { championPath } from '@/lib/champions';
import { splashArt } from '@/lib/ddragon';
import { getTheme } from '@/lib/skins';
import type { SkinEntry } from '@/types/skin';

interface SkinModalProps {
  /** The currently filtered list; ← / → move through it. */
  skins: SkinEntry[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  onSelectTheme: (themeId: number) => void;
}

/**
 * Full splash-art viewer. Closes on the close button, a click outside, or Esc
 * (handled by the shared Modal). Arrow keys / buttons step through the current results.
 */
export function SkinModal({ skins, index, onIndexChange, onClose, onSelectTheme }: SkinModalProps) {
  const skin = index == null ? undefined : skins[index];
  const total = skins.length;

  const go = (delta: number) => {
    if (index == null || total < 2) return;
    onIndexChange((index + delta + total) % total);
  };

  // ← / → keys while the viewer is open.
  useEffect(() => {
    if (index == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Preload neighbours so stepping feels instant.
  useEffect(() => {
    if (index == null || total < 2) return;
    for (const d of [1, -1]) {
      const s = skins[(index + d + total) % total];
      if (s) new Image().src = splashArt(s.championId, s.num);
    }
  }, [index, skins, total]);

  return (
    <Modal open={Boolean(skin)} onClose={onClose} title={skin?.name ?? '스킨'} hideTitle size="full">
      {skin && (
        <div className="flex flex-col">
          {/* Art */}
          {/* Height capped on larger screens so the name and actions stay visible without scrolling */}
          <div className="relative aspect-[1215/717] w-full overflow-hidden bg-bg md:max-h-[calc(100svh-16rem)]">
            <AnimatePresence initial={false}>
              <motion.img
                key={skin.id}
                src={splashArt(skin.championId, skin.num)}
                alt={`${skin.name} 스플래시 아트`}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE_CINEMATIC }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>

            {total > 1 &&
              [
                { d: -1, label: '이전 스킨', Icon: ChevronLeft, side: 'left-3 md:left-5' },
                { d: 1, label: '다음 스킨', Icon: ChevronRight, side: 'right-3 md:right-5' },
              ].map(({ d, label, Icon, side }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => go(d)}
                  aria-label={label}
                  className={`absolute top-1/2 ${side} inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-text/20 bg-bg/60 text-text backdrop-blur-md transition-colors hover:border-primary hover:text-primary md:h-12 md:w-12`}
                >
                  <Icon className="h-5 w-5" />
                </button>
              ))}
          </div>

          {/* Info */}
          <div className="flex flex-col gap-5 p-5 md:flex-row md:items-end md:justify-between md:p-7">
            <div className="min-w-0" aria-live="polite">
              {total > 1 && index != null && (
                <p className="text-data text-caption text-text-muted">
                  {index + 1} / {total}
                </p>
              )}
              <p className="mt-1 text-heading-lg text-text">{skin.name}</p>
              <p className="mt-1 text-body-sm text-text-secondary">{skin.championName}</p>
              {skin.themes.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="스킨 테마">
                  {skin.themes.map((id) => {
                    const theme = getTheme(id);
                    if (!theme) return null;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => onSelectTheme(id)}
                          className="rounded-sm border border-primary/40 bg-primary/5 px-2.5 py-1 text-caption text-primary transition-colors hover:border-primary hover:bg-primary/15"
                        >
                          {theme.name} 테마 보기
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <ButtonLink to={championPath(skin.championId)} variant="secondary" size="sm" rightIcon={<ArrowRight />}>
              {skin.championName} 상세 보기
            </ButtonLink>
          </div>
        </div>
      )}
    </Modal>
  );
}
