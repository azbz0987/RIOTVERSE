import { AnimatePresence, motion } from 'framer-motion';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { transition } from '@/components/motion/tokens';
import { cn } from '@/lib/cn';
import { passiveIcon, spellIcon } from '@/lib/ddragon';
import type { ChampionDetail, VideoFormat } from '@/types/champion';
import { AbilityVideo } from './AbilityVideo';

interface Ability {
  key: 'P' | 'Q' | 'W' | 'E' | 'R';
  label: string;
  name: string;
  description: string;
  icon: string;
  meta: { label: string; value: string }[];
  video: VideoFormat[];
}

function toAbilities(champion: ChampionDetail): Ability[] {
  const passive: Ability = {
    key: 'P',
    label: '패시브',
    name: champion.passive.name,
    description: champion.passive.description,
    icon: passiveIcon(champion.passive.image),
    meta: [],
    video: champion.passive.video,
  };
  const spells = champion.spells.map<Ability>((s) => {
    // Only values Data Dragon actually provides are shown.
    const meta: Ability['meta'] = [];
    if (s.cooldown) meta.push({ label: '재사용 대기시간', value: `${s.cooldown}초` });
    if (s.cost) meta.push({ label: '소모', value: `${s.cost.resource} ${s.cost.amount}` });
    if (s.range) meta.push({ label: '사거리', value: s.range });
    return {
      key: s.slot,
      label: s.slot === 'R' ? '궁극기' : '기본 스킬',
      name: s.name,
      description: s.description,
      icon: spellIcon(s.image),
      meta,
      video: s.video,
    };
  });
  return [passive, ...spells];
}

/** Passive + Q/W/E/R. Clicking (or arrow keys on) an icon swaps the detail panel. */
export function AbilitiesSection({ champion }: { champion: ChampionDetail }) {
  const abilities = toAbilities(champion);
  const [active, setActive] = useState(1); // start on Q — the passive is one click away
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = useId();
  const current = abilities[active] ?? abilities[0]!;

  const onKeyDown = (e: KeyboardEvent) => {
    const last = abilities.length - 1;
    const next =
      e.key === 'ArrowRight' ? (active === last ? 0 : active + 1)
      : e.key === 'ArrowLeft' ? (active === 0 ? last : active - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabsRef.current[next]?.focus();
  };

  return (
    <section aria-label="스킬" className="relative border-y border-border bg-surface/40">
      <div className="container-page section">
        <SectionTitle eyebrow="02 — Abilities" title="Abilities" description="스킬 아이콘을 선택하면 상세 정보를 볼 수 있어요." />

        <div className="mt-10 grid gap-8 lg:grid-cols-[auto_1fr] lg:gap-14">
          {/* Icons */}
          <div role="tablist" aria-label="스킬 목록" onKeyDown={onKeyDown} className="flex gap-3 lg:flex-col">
            {abilities.map((a, i) => {
              const selected = i === active;
              return (
                <button
                  key={a.key}
                  ref={(el) => {
                    tabsRef.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${a.key}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  className="group relative flex flex-col items-center gap-2 lg:flex-row lg:gap-4"
                >
                  <span
                    className={cn(
                      'relative block h-14 w-14 overflow-hidden rounded-md border-2 transition-[border-color,box-shadow,filter] duration-base md:h-16 md:w-16',
                      selected
                        ? 'border-primary shadow-glow-primary'
                        : 'border-border-strong grayscale-[60%] group-hover:border-primary/60 group-hover:grayscale-0',
                    )}
                  >
                    <img src={a.icon} alt="" width={64} height={64} className="h-full w-full object-cover" />
                  </span>
                  <span
                    className={cn(
                      'font-display text-sm font-bold transition-colors lg:hidden',
                      selected ? 'text-primary' : 'text-text-muted',
                    )}
                  >
                    {a.key}
                  </span>
                  <span className="hidden text-left lg:block">
                    <span className={cn('block font-display text-sm font-bold', selected ? 'text-primary' : 'text-text-muted')}>
                      {a.key}
                    </span>
                    <span className={cn('block max-w-[11rem] truncate text-body-sm', selected ? 'text-text' : 'text-text-secondary')}>
                      {a.name}
                    </span>
                  </span>
                  {selected && (
                    <motion.span
                      layoutId={`${baseId}-indicator`}
                      transition={transition.base}
                      className="absolute -bottom-2 h-0.5 w-6 bg-primary lg:-left-4 lg:bottom-auto lg:top-1/2 lg:h-6 lg:w-0.5 lg:-translate-y-1/2"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Detail panel */}
          <div
            id={`${baseId}-panel`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${current.key}`}
            className="relative min-h-[16rem] overflow-hidden rounded-lg border border-border bg-bg/60 p-6 md:p-8"
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={transition.base}
                className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-8"
              >
                {/* Text: left on PC, above the clip on tablet / mobile */}
                <div className="min-w-0">
                  <div className="flex items-start gap-5">
                    <img
                      src={current.icon}
                      alt=""
                      width={64}
                      height={64}
                      className="h-16 w-16 shrink-0 rounded-md border border-primary/50 md:h-20 md:w-20"
                    />
                    <div className="min-w-0">
                      <p className="eyebrow">
                        {current.key} · {current.label}
                      </p>
                      <h3 className="mt-1.5 text-heading-lg text-text">{current.name}</h3>
                    </div>
                  </div>

                  {current.meta.length > 0 && (
                    <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-y border-border py-4">
                      {current.meta.map((m) => (
                        <div key={m.label}>
                          <dt className="text-caption text-text-muted">{m.label}</dt>
                          <dd className="text-data mt-0.5 text-body-sm text-text">{m.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <p className="mt-6 whitespace-pre-line text-body text-text-secondary">{current.description}</p>
                </div>

                {/* Official preview clip: right side on PC */}
                <AbilityVideo
                  key={`${champion.key}-${current.key}`}
                  championKey={champion.key}
                  slot={current.key}
                  formats={current.video}
                  abilityName={current.name}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
