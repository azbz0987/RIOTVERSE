/**
 * Builds the champion data from Riot's public Data Dragon (ko_KR):
 *
 *   src/data/champions.json          list data for the CHAMPIONS page (all champions)
 *   src/data/champions/<id>.json     detail data for /champions/<id> (one file per champion,
 *                                    same structure for every champion, loaded on demand)
 *
 * Positions come from the hand-written scripts/champion-roles.json because
 * Data Dragon has no lane information.
 *
 * Accuracy rules — nothing is invented:
 *  - chroma entries (no artwork of their own) are dropped from skins;
 *  - every remaining skin is checked against the image CDN and dropped if its art is missing;
 *  - ability cost / cooldown / range are kept only when Data Dragon gives a real value;
 *  - ability preview videos (Riot's official clips) are linked only after the CDN confirms
 *    the file exists; formats are listed per ability, an empty list means "no video".
 *
 * Usage: npm run data:champions
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const DDRAGON = 'https://ddragon.leagueoflegends.com';
/** Riot's ability preview clips (the ones on the official champion pages). Must match src/lib/ddragon.ts. */
const ABILITY_VIDEO = 'https://d28xe8vt774jo5.cloudfront.net/champion-abilities';
const VIDEO_FORMATS = ['webm', 'mp4'];

const abilityVideoUrl = (key, slot, format) => {
  const k = key.padStart(4, '0');
  return `${ABILITY_VIDEO}/${k}/ability_${k}_${slot}1.${format}`;
};
const ROLES = new Set(['top', 'jungle', 'mid', 'adc', 'support']);
const SLOTS = ['Q', 'W', 'E', 'R'];

const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};

/** Runs async tasks with a concurrency limit. */
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i], i);
      }
    }),
  );
  return results;
}

const imageExists = async (url) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (res.status === 200) return true;
      if (res.status === 403 || res.status === 404) return false;
    } catch {
      // network hiccup — retry
    }
  }
  throw new Error(`Could not check ${url}`);
};

/** Data Dragon difficulty is 1–10; the UI shows three levels. */
const toLevel = (score) => (score <= 3 ? 1 : score <= 7 ? 2 : 3);

/** Data Dragon descriptions contain light HTML (<br>, <font>, <status> …). Keep text + line breaks. */
const cleanText = (html) =>
  html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/** "0" or "0/0/0" means "no value". */
const meaningful = (burn) => (burn && !/^0(\/0)*$/.test(burn) ? burn : null);

function spellCost(spell, partype) {
  const cost = meaningful(spell.costBurn);
  // Only trust the cost when the resource template is the plain "<resource> <cost>" form.
  if (!cost || !/^\{\{ abilityresourcename \}\} \{\{ cost \}\}$/.test(spell.resource ?? '')) return null;
  return { amount: cost, resource: partype };
}

function spellRange(rangeBurn) {
  if (!rangeBurn || rangeBurn === 'self') return null;
  const values = rangeBurn.split('/').map(Number);
  if (values.some((v) => !Number.isFinite(v) || v <= 0)) return null;
  if (values.every((v) => v >= 25000)) return '전역';
  return rangeBurn;
}

// ---------------------------------------------------------------------------

const [version] = await getJson(`${DDRAGON}/api/versions.json`);
const full = (await getJson(`${DDRAGON}/cdn/${version}/data/ko_KR/championFull.json`)).data;
const roles = JSON.parse(await readFile(new URL('./champion-roles.json', import.meta.url), 'utf8'));

const missing = Object.keys(full).filter((id) => !roles[id]);
if (missing.length) {
  throw new Error(`Add positions to scripts/champion-roles.json for: ${missing.join(', ')}`);
}

const ids = Object.keys(full);
console.log(`Data Dragon ${version}: ${ids.length} champions. Checking skin artwork…`);

const details = await mapLimit(ids, 4, async (id) => {
  const c = full[id];
  const championRoles = roles[id];
  const invalid = championRoles.filter((r) => !ROLES.has(r));
  if (invalid.length) throw new Error(`${id}: unknown position ${invalid.join(', ')}`);

  const candidateSkins = c.skins.filter((s) => !('parentSkin' in s)); // chromas have no artwork
  const checks = await mapLimit(candidateSkins, 8, (s) =>
    imageExists(`${DDRAGON}/cdn/img/champion/splash/${id}_${s.num}.jpg`),
  );
  const skins = candidateSkins
    .filter((_, i) => checks[i])
    .map((s) => ({ id: s.id, num: s.num, name: s.num === 0 ? c.name : s.name, hasChromas: Boolean(s.chromas) }));

  // Which preview clip formats exist for P / Q / W / E / R.
  const videoChecks = await mapLimit(['P', ...SLOTS], 5, async (slot) => {
    const found = await mapLimit(VIDEO_FORMATS, 2, (f) => imageExists(abilityVideoUrl(c.key, slot, f)));
    return VIDEO_FORMATS.filter((_, i) => found[i]);
  });
  const [passiveVideo, ...spellVideos] = videoChecks;

  return {
    id: c.id,
    key: c.key,
    name: c.name,
    title: c.title,
    roles: championRoles,
    difficulty: toLevel(c.info.difficulty),
    difficultyScore: c.info.difficulty,
    tags: c.tags,
    lore: cleanText(c.lore),
    resource: c.partype && c.partype !== '없음' ? c.partype : null,
    info: c.info,
    stats: c.stats,
    passive: {
      name: c.passive.name,
      description: cleanText(c.passive.description),
      image: c.passive.image.full,
      video: passiveVideo,
    },
    spells: c.spells.map((s, i) => ({
      slot: SLOTS[i],
      name: s.name,
      description: cleanText(s.description),
      cooldown: meaningful(s.cooldownBurn),
      cost: spellCost(s, c.partype),
      range: spellRange(s.rangeBurn),
      maxRank: s.maxrank,
      image: s.image.full,
      video: spellVideos[i],
    })),
    skins,
  };
});

const collator = new Intl.Collator('ko');
details.sort((a, b) => collator.compare(a.name, b.name));

// List data (small, bundled with the CHAMPIONS page).
const champions = details.map(({ id, key, name, title, roles: r, difficulty, difficultyScore, tags }) => ({
  id,
  key,
  name,
  title,
  roles: r,
  difficulty,
  difficultyScore,
  tags,
}));

const dataDir = new URL('../src/data/', import.meta.url);
const detailDir = new URL('./champions/', dataDir);
await rm(detailDir, { recursive: true, force: true });
await mkdir(detailDir, { recursive: true });

await writeFile(new URL('./champions.json', dataDir), JSON.stringify({ version, champions }, null, 2) + '\n');
for (const d of details) {
  await writeFile(new URL(`./${d.id.toLowerCase()}.json`, detailDir), JSON.stringify(d, null, 2) + '\n');
}

const skinCount = details.reduce((n, d) => n + d.skins.length, 0);
const abilities = details.flatMap((d) => [d.passive, ...d.spells]);
const withVideo = abilities.filter((a) => a.video.length > 0).length;
console.log(`Wrote ${details.length} champions and ${skinCount} skins.`);
console.log(`Ability videos: ${withVideo} / ${abilities.length}`);
const missingVideo = details
  .map((d) => ({ id: d.id, slots: [d.passive, ...d.spells].map((a, i) => (a.video.length ? null : 'PQWER'[i])).filter(Boolean) }))
  .filter((d) => d.slots.length);
if (missingVideo.length) console.log('No video:', missingVideo.map((d) => `${d.id}(${d.slots.join('')})`).join(' '));
