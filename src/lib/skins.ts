import data from '@/data/skins.json';
import { isChoseongOnly, normalize, toChoseong } from '@/lib/champions';
import type { SkinEntry, SkinTheme } from '@/types/skin';

export const SKINS = data.skins as SkinEntry[];
export const THEMES = data.themes as SkinTheme[];

const themeById = new Map(THEMES.map((t) => [t.id, t]));
export const getTheme = (id: number | null | undefined) => (id == null ? undefined : themeById.get(id));

/** Themes chosen by the data script for the intro cards (largest lines with an official description). */
export const FEATURED_THEMES = data.featured.map((id) => themeById.get(id)).filter((t): t is SkinTheme => Boolean(t));

/** Themes for the dropdown, alphabetical so a known name is easy to find. */
export const THEMES_BY_NAME = [...THEMES].sort((a, b) => a.name.localeCompare(b.name, 'ko'));

/** Champions that have at least one skin, with their skin count, in name order. */
export const SKIN_CHAMPIONS = (() => {
  const map = new Map<string, { id: string; name: string; count: number }>();
  for (const s of SKINS) {
    const entry = map.get(s.championId) ?? { id: s.championId, name: s.championName, count: 0 };
    entry.count += 1;
    map.set(s.championId, entry);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'ko'));
})();

const index = new Map(
  SKINS.map((s) => [
    s.id,
    {
      text: normalize(`${s.name}|${s.championName}|${s.championId}|${s.themes.map((t) => themeById.get(t)?.name ?? '').join('|')}`),
      choseong: toChoseong(normalize(s.name)),
    },
  ]),
);

export interface SkinFilters {
  query: string;
  /** Lowercase champion id, or '' for all. */
  champion: string;
  /** Theme id, or null for all. */
  theme: number | null;
}

/** Search (skin / champion / theme name, Korean initials) + champion + theme, combined. */
export function filterSkins({ query, champion, theme }: SkinFilters): SkinEntry[] {
  const q = normalize(query);
  const initials = isChoseongOnly(q);
  return SKINS.filter((s) => {
    if (champion && s.championId.toLowerCase() !== champion) return false;
    if (theme != null && !s.themes.includes(theme)) return false;
    if (!q) return true;
    const i = index.get(s.id);
    return Boolean(i && (initials ? i.choseong.includes(q) : i.text.includes(q)));
  });
}
