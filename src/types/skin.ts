/** One skin in src/data/skins.json (built by scripts/build-skins.mjs). */
export interface SkinEntry {
  /** Data Dragon skin id, e.g. "103007". */
  id: string;
  championId: string;
  championName: string;
  /** Number used in image paths: <ChampionId>_<num>.jpg */
  num: number;
  name: string;
  /** Theme (skin line) ids; empty when the source has no line for this skin. */
  themes: number[];
}

/** A skin line such as "K/DA" or "영혼의 꽃". */
export interface SkinTheme {
  id: number;
  name: string;
  /** Official line description, or null when there is none. */
  description: string | null;
  count: number;
  /** Skin id used as the theme's cover art. */
  cover: string | null;
}
