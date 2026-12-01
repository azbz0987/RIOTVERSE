import { motion } from 'framer-motion';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { EASE_CINEMATIC } from '@/components/motion/tokens';
import type { ChampionDetail, ChampionStats } from '@/types/champion';

const PLAYSTYLE: { key: keyof ChampionDetail['info']; label: string }[] = [
  { key: 'attack', label: '공격' },
  { key: 'defense', label: '방어' },
  { key: 'magic', label: '마법' },
  { key: 'difficulty', label: '난이도' },
];

const fmt = (n: number) => (Number.isInteger(n) ? n.toLocaleString('ko-KR') : n.toLocaleString('ko-KR', { maximumFractionDigits: 3 }));

interface StatRow {
  label: string;
  base: string;
  growth: string | null;
}

/** Base stats exactly as Data Dragon gives them. A growth of 0 is shown as "—", not "+0". */
function statRows(stats: ChampionStats, resource: string | null): StatRow[] {
  const growth = (v: number, suffix = '') => (v > 0 ? `+${fmt(v)}${suffix}` : null);
  const rows: StatRow[] = [{ label: '체력', base: fmt(stats.hp), growth: growth(stats.hpperlevel) }];
  if (resource && stats.mp > 0) rows.push({ label: resource, base: fmt(stats.mp), growth: growth(stats.mpperlevel) });
  rows.push(
    { label: '공격력', base: fmt(stats.attackdamage), growth: growth(stats.attackdamageperlevel) },
    { label: '공격 속도', base: fmt(stats.attackspeed), growth: growth(stats.attackspeedperlevel, '%') },
    { label: '방어력', base: fmt(stats.armor), growth: growth(stats.armorperlevel) },
    { label: '마법 저항력', base: fmt(stats.spellblock), growth: growth(stats.spellblockperlevel) },
    { label: '공격 사거리', base: fmt(stats.attackrange), growth: null },
    { label: '이동 속도', base: fmt(stats.movespeed), growth: null },
  );
  return rows;
}

/** Story + Riot's playstyle ratings + base stats. */
export function OverviewSection({ champion }: { champion: ChampionDetail }) {
  return (
    <section aria-label={`${champion.name} 소개와 능력치`} className="container-page section">
      <div className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        {/* Story */}
        <div>
          <SectionTitle eyebrow="01 — Story" title="Biography" />
          <p className="mt-8 whitespace-pre-line text-body-lg text-text-secondary first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-[3.25rem] first-letter:leading-[0.9] first-letter:text-primary">
            {champion.lore}
          </p>
        </div>

        {/* Playstyle + stats */}
        <div className="space-y-12">
          <div>
            <h3 className="eyebrow mb-1">Playstyle</h3>
            <p className="mb-6 text-caption text-text-muted">Riot 공식 성향 지표 · 10점 만점</p>
            <dl className="space-y-4">
              {PLAYSTYLE.map(({ key, label }, i) => {
                const value = champion.info[key];
                return (
                  <div key={key} className="grid grid-cols-[4.5rem_1fr_2rem] items-center gap-4">
                    <dt className="text-body-sm text-text-secondary">{label}</dt>
                    <dd className="h-1.5 overflow-hidden rounded-full bg-surface-overlay" aria-hidden>
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${value * 10}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, delay: i * 0.08, ease: EASE_CINEMATIC }}
                        className={key === 'difficulty' ? 'h-full bg-accent' : 'h-full bg-gradient-gold'}
                      />
                    </dd>
                    <dd className="text-data text-right text-data-sm text-text">
                      {value}
                      <span className="sr-only">점</span>
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <div>
            <h3 className="eyebrow mb-1">Base Stats</h3>
            <p className="mb-6 text-caption text-text-muted">1레벨 기본값 · 레벨당 성장치</p>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border [&>div:last-child:nth-child(odd)]:col-span-2">
              {statRows(champion.stats, champion.resource).map((row) => (
                <div key={row.label} className="flex flex-col gap-1 bg-surface px-4 py-3.5">
                  <dt className="text-caption text-text-muted">{row.label}</dt>
                  <dd className="flex items-baseline gap-2">
                    <span className="text-data text-data-md text-text">{row.base}</span>
                    <span className="text-data text-data-sm text-text-muted">{row.growth ?? ''}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-caption text-text-muted">
              Riot Data Dragon 기준 수치이며, 실제 게임 패치에 따라 다를 수 있어요.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
