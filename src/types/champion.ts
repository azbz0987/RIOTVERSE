export type Role = 'top' | 'jungle' | 'mid' | 'adc' | 'support';

/** 1 = 쉬움 · 2 = 보통 · 3 = 어려움 */
export type Difficulty = 1 | 2 | 3;

export const ROLES: Role[] = ['top', 'jungle', 'mid', 'adc', 'support'];

/** English labels (filters, card chips). */
export const ROLE_LABEL: Record<Role, string> = {
  top: 'TOP',
  jungle: 'JUNGLE',
  mid: 'MID',
  adc: 'ADC',
  support: 'SUPPORT',
};

/** Korean labels (screen readers, descriptions). */
export const ROLE_LABEL_KO: Record<Role, string> = {
  top: '탑',
  jungle: '정글',
  mid: '미드',
  adc: '원거리 딜러',
  support: '서포터',
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  1: '쉬움',
  2: '보통',
  3: '어려움',
};

/** One entry of src/data/champions.json (built by scripts/build-champions.mjs). */
export interface Champion {
  /** Data Dragon id, used in URLs and image paths, e.g. "MonkeyKing". */
  id: string;
  key: string;
  /** Korean name, e.g. "아리". */
  name: string;
  /** Korean title, e.g. "구미호". */
  title: string;
  roles: Role[];
  difficulty: Difficulty;
  /** Raw Data Dragon difficulty 1–10, used for finer sorting. */
  difficultyScore: number;
  tags: string[];
}
