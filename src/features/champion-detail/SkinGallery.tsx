import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { useDragScroll } from '@/hooks/useDragScroll';
import { cn } from '@/lib/cn';
import { loadingArt, splashArt } from '@/lib/ddragon';
import type { ChampionDetail } from '@/types/champion';

/** Time each skin stays on the stage before sliding to the next. */
const SLIDE_MS = 5000;
/** After the user touches / drags / clicks the gallery, autoplay waits this long. */
const IDLE_AFTER_INTERACTION_MS = 6000;
/** Horizontal swipe distance (px) on the stage that changes the slide. */
const SWIPE_PX = 60;

/** Gentle ease-in-out: starts and ends slowly, no snap. */
const EASE_SOFT = [0.45, 0, 0.2, 1] as const;

/**
 * Soft slide: the new skin drifts in a short way (not a full width) while fading in
 * ON TOP of the previous one, which stays opaque underneath and drifts slightly the
 * other way. No dark dip between images, no fast whip across the screen.
 */
const slide = {
  enter: (dir: number) => ({ x: dir > 0 ? '10%' : '-10%', opacity: 0, scale: 1.03, zIndex: 1 }),
  center: {
    x: '0%',
    opacity: 1,
    scale: 1,
    zIndex: 1,
    transition: {
      x: { duration: 1.2, ease: EASE_SOFT },
      scale: { duration: 1.4, ease: EASE_SOFT },
      opacity: { duration: 0.9, ease: 'easeOut' },
    },
  },
  exit: (dir: number) => ({
    x: dir > 0 ? '-6%' : '6%',
    opacity: 1,
    zIndex: 0,
    transition: { x: { duration: 1.2, ease: EASE_SOFT }, opacity: { duration: 1.2 } },
  }),
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface SkinGalleryProps {
  champion: ChampionDetail;
  selected: number;
  onSelect: (index: number) => void;
}

/**
 * Skin slideshow: the stage slides to the next skin every 5 s (with a timer bar and a
 * pause button), can be swiped / dragged, and stays in sync with the hero art.
 * The thumbnail strip scrolls with its scrollbar, the wheel, touch, or mouse drag.
 *
 * Autoplay pauses while: hovered, keyboard-focused, off screen, the tab is hidden,
 * the user paused it, or shortly after any interaction. Reduced-motion users start paused.
 */
export function SkinGallery({ champion, selected, onSelect }: SkinGalleryProps) {
  const { skins } = champion;
  const count = skins.length;
  const skin = skins[selected] ?? skins[0]!;

  const [direction, setDirection] = useState(1);
  const [userPaused, setUserPaused] = useState(prefersReducedMotion);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  const rootRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const elapsedRef = useRef(0);
  const lastInteractionRef = useRef(0);
  const { ref: stripRef, dragging } = useDragScroll<HTMLUListElement>();

  const playing = !userPaused && !hovered && !keyboardFocus && inView && pageVisible && count > 1;

  const select = (index: number, dir: number) => {
    setDirection(dir);
    onSelect(index);
  };
  const go = (delta: number) => select((selected + delta + count) % count, delta);
  const markInteraction = () => {
    lastInteractionRef.current = performance.now();
  };

  // Visibility of the gallery and of the browser tab.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), { threshold: 0.35 });
    io.observe(el);
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // A new slide restarts the timer.
  useEffect(() => {
    elapsedRef.current = 0;
    if (barRef.current) barRef.current.style.transform = 'scaleX(0)';
  }, [selected]);

  // Timer loop: drawn straight onto the bar (no re-render per frame); pausing keeps the elapsed time.
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (now - lastInteractionRef.current > IDLE_AFTER_INTERACTION_MS) {
        elapsedRef.current += dt;
        if (barRef.current) barRef.current.style.transform = `scaleX(${Math.min(elapsedRef.current / SLIDE_MS, 1)})`;
        if (elapsedRef.current >= SLIDE_MS) {
          goRef.current(1);
          return; // the [selected] change resets the timer; this effect restarts with it
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, selected]);

  // Keep the selected thumbnail centred in the strip (horizontal scroll only, never the page).
  // Autoplay is idle while the user browses the strip, so this never fights a drag.
  useEffect(() => {
    const strip = stripRef.current;
    const thumb = strip?.children[selected] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2, behavior: 'smooth' });
  }, [selected, stripRef]);

  const onPanEnd = (_: PointerEvent, info: PanInfo) => {
    const { x, y } = info.offset;
    if (Math.abs(x) > SWIPE_PX && Math.abs(x) > Math.abs(y)) {
      markInteraction();
      go(x < 0 ? 1 : -1);
    }
  };

  const onFocus = (e: FocusEvent) => setKeyboardFocus((e.target as HTMLElement).matches(':focus-visible'));
  const onBlur = (e: FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setKeyboardFocus(false);
  };

  return (
    <section
      id="skins"
      ref={rootRef}
      aria-label="스킨"
      aria-roledescription="carousel"
      className="container-page section scroll-mt-header"
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <SectionTitle
        eyebrow="03 — Skins"
        title="Skin Gallery"
        description={`${champion.name}의 스킨 ${count}종. 5초마다 다음 스킨으로 넘어가고, 선택한 스킨은 페이지 상단 이미지에도 적용돼요.`}
      />

      <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onPointerDown={markInteraction}>
        {/* Stage */}
        <motion.div
          onPanEnd={onPanEnd}
          style={{ touchAction: 'pan-y' }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(1);
            if (e.key === 'ArrowLeft') go(-1);
          }}
          className="relative mt-10 aspect-[1215/717] cursor-grab select-none overflow-hidden rounded-lg border border-border bg-surface active:cursor-grabbing"
        >
          <AnimatePresence initial={false} custom={direction}>
            <motion.img
              key={skin.num}
              src={splashArt(champion.id, skin.num)}
              alt={`${skin.name} 스플래시 아트`}
              draggable={false}
              custom={direction}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-scrim-bottom" />

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 md:p-7">
            <div aria-live={playing ? 'off' : 'polite'}>
              <p className="text-data text-caption text-primary">
                {String(selected + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </p>
              <p className="mt-1 text-heading-md text-text md:text-heading-lg">{skin.name}</p>
              {skin.hasChromas && <p className="mt-1 text-caption text-text-secondary">크로마 있음</p>}
            </div>
            {count > 1 && (
              <div className="flex shrink-0 gap-2">
                <StageButton label={userPaused ? '자동 넘김 재생' : '자동 넘김 일시정지'} onClick={() => setUserPaused((p) => !p)}>
                  {userPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </StageButton>
                <StageButton label="이전 스킨" onClick={() => go(-1)}>
                  <ChevronLeft className="h-5 w-5" />
                </StageButton>
                <StageButton label="다음 스킨" onClick={() => go(1)}>
                  <ChevronRight className="h-5 w-5" />
                </StageButton>
              </div>
            )}
          </div>

          {/* Timer bar */}
          {count > 1 && (
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-text/10">
              <span
                ref={barRef}
                className={cn('block h-full origin-left bg-primary', !playing && 'opacity-60')}
                style={{ transform: 'scaleX(0)' }}
              />
            </span>
          )}
        </motion.div>

        {/* Thumbnails: scrollbar, wheel, touch swipe, or mouse drag */}
        {count > 1 && (
          <ul
            ref={stripRef}
            aria-label="스킨 선택"
            className={cn(
              'scrollbar-gold relative -mx-gutter mt-4 flex gap-3 overflow-x-auto px-gutter pb-3',
              dragging ? 'cursor-grabbing' : 'cursor-grab',
            )}
          >
            {skins.map((s, i) => {
              const active = i === selected;
              return (
                <li key={s.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => select(i, i > selected ? 1 : -1)}
                    aria-pressed={active}
                    aria-label={s.name}
                    title={s.name}
                    className={cn(
                      'relative block w-20 overflow-hidden rounded-md border-2 transition-[border-color,opacity,box-shadow] duration-base md:w-24',
                      dragging ? 'cursor-grabbing' : 'cursor-pointer',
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
                      draggable={false}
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
      </div>
    </section>
  );
}

function StageButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      onPointerDown={(e) => e.stopPropagation()} // a tap on a button is not a swipe
      aria-label={label}
      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-text/20 bg-bg/60 text-text backdrop-blur-md transition-colors hover:border-primary hover:text-primary"
    >
      {children}
    </button>
  );
}
