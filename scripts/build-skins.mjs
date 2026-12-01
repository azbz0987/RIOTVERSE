/**
 * Builds src/data/skins.json for the SKINS page.
 *
 *  - Skins: every non-default skin already listed in src/data/champions/<id>.json
 *    (Data Dragon, artwork verified by build-champions.mjs).
 *  - Themes (skin lines such as "K/DA", "영혼의 꽃"): Community Dragon's ko_KR
 *    skins.json + skinlines.json, extracted from the game client. Data Dragon has
 *    no skin-line data. Skins with no line in that data simply have no theme.
 *
 * Run after build-champions.mjs:  npm run data:skins
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';

const CDRAGON = 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/ko_kr/v1';
/** How many themes get a large intro card at the top of the page. */
const FEATURED_COUNT = 8;
/** "레거시" groups retired skins; it is a status, not a visual theme, so it is never featured. */
const NOT_FEATURED = new Set(['레거시']);

const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};

const detailDir = new URL('../src/data/champions/', import.meta.url);
const files = (await readdir(detailDir)).filter((f) => f.endsWith('.json'));
const champions = await Promise.all(files.map(async (f) => JSON.parse(await readFile(new URL(f, detailDir), 'utf8'))));

const [cdSkins, cdLines] = await Promise.all([getJson(`${CDRAGON}/skins.json`), getJson(`${CDRAGON}/skinlines.json`)]);
const lineById = new Map(cdLines.map((l) => [l.id, l]));

const collator = new Intl.Collator('ko');

const skins = champions
  .flatMap((c) =>
    c.skins
      .filter((s) => s.num !== 0) // the default look is not a skin
      .map((s) => {
        const themeIds = (cdSkins[Number(s.id)]?.skinLines ?? []).map((l) => l.id).filter((id) => lineById.has(id));
        return {
          id: s.id,
          championId: c.id,
          championName: c.name,
          num: s.num,
          name: s.name,
          themes: themeIds,
        };
      }),
  )
  .sort((a, b) => collator.compare(a.championName, b.championName) || a.num - b.num);

// Themes actually used by at least one skin.
const counts = new Map();
for (const s of skins) for (const t of s.themes) counts.set(t, (counts.get(t) ?? 0) + 1);

const themes = [...counts.entries()]
  .map(([id, count]) => {
    const line = lineById.get(id);
    return {
      id,
      name: line.name,
      description: line.description?.trim() || null,
      count,
      // Cover art: the theme's first skin in name order.
      cover: skins.find((s) => s.themes.includes(id))?.id ?? null,
    };
  })
  .sort((a, b) => b.count - a.count || collator.compare(a.name, b.name));

const featured = themes
  .filter((t) => !NOT_FEATURED.has(t.name) && t.description)
  .slice(0, FEATURED_COUNT)
  .map((t) => t.id);

await writeFile(
  new URL('../src/data/skins.json', import.meta.url),
  JSON.stringify({ featured, themes, skins }) + '\n',
);

const themed = skins.filter((s) => s.themes.length > 0).length;
console.log(`Wrote ${skins.length} skins (${themed} with a theme) and ${themes.length} themes.`);
