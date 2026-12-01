/**
 * Builds src/data/champions.json from Riot's public Data Dragon (ko_KR)
 * plus the hand-written position map in scripts/champion-roles.json
 * (Data Dragon has no lane information).
 *
 * Usage: npm run data:champions
 * Re-run after a game patch to pick up new champions; the script fails
 * if any champion is missing from champion-roles.json.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const DDRAGON = 'https://ddragon.leagueoflegends.com';
const ROLES = new Set(['top', 'jungle', 'mid', 'adc', 'support']);

const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};

/** Data Dragon difficulty is 1–10; the UI shows three levels. */
const toLevel = (score) => (score <= 3 ? 1 : score <= 7 ? 2 : 3);

const [version] = await getJson(`${DDRAGON}/api/versions.json`);
const { data } = await getJson(`${DDRAGON}/cdn/${version}/data/ko_KR/champion.json`);
const roles = JSON.parse(await readFile(new URL('./champion-roles.json', import.meta.url), 'utf8'));

const missing = Object.keys(data).filter((id) => !roles[id]);
if (missing.length) {
  throw new Error(`Add positions to scripts/champion-roles.json for: ${missing.join(', ')}`);
}

const champions = Object.values(data)
  .map((c) => {
    const championRoles = roles[c.id];
    const invalid = championRoles.filter((r) => !ROLES.has(r));
    if (invalid.length) throw new Error(`${c.id}: unknown position ${invalid.join(', ')}`);
    return {
      id: c.id,
      key: c.key,
      name: c.name,
      title: c.title,
      roles: championRoles,
      difficulty: toLevel(c.info.difficulty),
      difficultyScore: c.info.difficulty,
      tags: c.tags,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name, 'ko'));

await mkdir(new URL('../src/data/', import.meta.url), { recursive: true });
await writeFile(
  new URL('../src/data/champions.json', import.meta.url),
  JSON.stringify({ version, champions }, null, 2) + '\n',
);

console.log(`Wrote ${champions.length} champions (Data Dragon ${version})`);
