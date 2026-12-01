import data from '@/data/champions.json';
import type { Champion, Role } from '@/types/champion';

export const DATA_VERSION: string = data.version;
export const CHAMPIONS = data.champions as Champion[];

const byId = new Map(CHAMPIONS.map((c) => [c.id.toLowerCase(), c]));

/** Case-insensitive lookup by Data Dragon id ("ahri" or "Ahri"). */
export const getChampion = (id: string | undefined) => (id ? byId.get(id.toLowerCase()) : undefined);

export type RoleFilter = 'all' | Role;
export type SortKey = 'name' | 'difficulty-asc' | 'difficulty-desc';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'name', label: '이름순' },
  { value: 'difficulty-asc', label: '난이도 낮은순' },
  { value: 'difficulty-desc', label: '난이도 높은순' },
];

// ---------- Search ----------

const CHOSEONG = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

/** "가렌" → "ㄱㄹ". Non-Hangul characters pass through unchanged. */
function toChoseong(text: string): string {
  return Array.from(text, (ch) => {
    const code = ch.charCodeAt(0) - 0xac00;
    return code >= 0 && code <= 11171 ? CHOSEONG.charAt(Math.floor(code / 588)) : ch;
  }).join('');
}

const normalize = (text: string) => text.toLowerCase().replace(/[\s'.]/g, '');
const isChoseongOnly = (text: string) => /^[ㄱ-ㅎ]+$/.test(text);

/** Precomputed search keys per champion: Korean name, English id, title, initials. */
const searchIndex = new Map(
  CHAMPIONS.map((c) => [
    c.id,
    {
      text: normalize(`${c.name}|${c.id}|${c.title}`),
      choseong: toChoseong(normalize(c.name)),
    },
  ]),
);

/** Matches Korean name, English name, title, or Korean initials ("ㅇㄹ" → 아리). */
export function matchesQuery(champion: Champion, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  const index = searchIndex.get(champion.id);
  if (!index) return false;
  return isChoseongOnly(q) ? index.choseong.includes(q) : index.text.includes(q);
}

// ---------- Filter + sort ----------

const collator = new Intl.Collator('ko');

const comparators: Record<SortKey, (a: Champion, b: Champion) => number> = {
  name: (a, b) => collator.compare(a.name, b.name),
  'difficulty-asc': (a, b) => a.difficultyScore - b.difficultyScore || collator.compare(a.name, b.name),
  'difficulty-desc': (a, b) => b.difficultyScore - a.difficultyScore || collator.compare(a.name, b.name),
};

/** Applies search, position filter and sort together. Pure — safe to unit test. */
export function queryChampions(
  champions: Champion[],
  { query, role, sort }: { query: string; role: RoleFilter; sort: SortKey },
): Champion[] {
  return champions
    .filter((c) => (role === 'all' || c.roles.includes(role)) && matchesQuery(c, query))
    .sort(comparators[sort]);
}

/** Number of champions per position for the current search (filter tab counts). */
export function countByRole(champions: Champion[], query: string): Record<RoleFilter, number> {
  const counts: Record<RoleFilter, number> = { all: 0, top: 0, jungle: 0, mid: 0, adc: 0, support: 0 };
  for (const c of champions) {
    if (!matchesQuery(c, query)) continue;
    counts.all += 1;
    for (const r of c.roles) counts[r] += 1;
  }
  return counts;
}
