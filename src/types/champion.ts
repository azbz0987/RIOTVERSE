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

/** Data Dragon class tags → Korean. */
export const TAG_LABEL: Record<string, string> = {
  Assassin: '암살자',
  Fighter: '전사',
  Mage: '마법사',
  Marksman: '원거리',
  Support: '서포터',
  Tank: '탱커',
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

export type SpellSlot = 'Q' | 'W' | 'E' | 'R';

/** Formats of Riot's official ability preview clip that exist; empty = no clip. */
export type VideoFormat = 'webm' | 'mp4';

export interface Spell {
  slot: SpellSlot;
  name: string;
  description: string;
  /** "7" or "9/8/7/6/5" (seconds per rank); null when Data Dragon has none. */
  cooldown: string | null;
  cost: { amount: string; resource: string } | null;
  /** "970", "전역", or null when self-cast / unknown. */
  range: string | null;
  maxRank: number;
  /** File name under cdn/<version>/img/spell/. */
  image: string;
  video: VideoFormat[];
}

export interface Skin {
  id: string;
  /** Number used in image paths: <ChampionId>_<num>.jpg */
  num: number;
  name: string;
  hasChromas: boolean;
}

/** Data Dragon base stats; *perlevel values are growth per level. */
export interface ChampionStats {
  hp: number;
  hpperlevel: number;
  mp: number;
  mpperlevel: number;
  movespeed: number;
  armor: number;
  armorperlevel: number;
  spellblock: number;
  spellblockperlevel: number;
  attackrange: number;
  attackdamage: number;
  attackdamageperlevel: number;
  attackspeed: number;
  /** Percent per level. */
  attackspeedperlevel: number;
}

/** One file in src/data/champions/<id>.json — the same structure for every champion. */
export interface ChampionDetail extends Champion {
  lore: string;
  /** Resource name such as "마나", "기력"; null for resourceless champions. */
  resource: string | null;
  /** Riot's 1–10 playstyle ratings. */
  info: { attack: number; defense: number; magic: number; difficulty: number };
  stats: ChampionStats;
  passive: { name: string; description: string; image: string; video: VideoFormat[] };
  spells: Spell[];
  skins: Skin[];
}
