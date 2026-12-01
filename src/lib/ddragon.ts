import data from '@/data/champions.json';

const CDN = 'https://ddragon.leagueoflegends.com/cdn';
const VERSION: string = data.version;

/** Portrait loading-screen art (308×560). */
export const loadingArt = (championId: string, skinNum = 0) =>
  `${CDN}/img/champion/loading/${championId}_${skinNum}.jpg`;

/** Wide splash art (1215×717). */
export const splashArt = (championId: string, skinNum = 0) =>
  `${CDN}/img/champion/splash/${championId}_${skinNum}.jpg`;

/** Ability icon (64×64). */
export const spellIcon = (file: string) => `${CDN}/${VERSION}/img/spell/${file}`;

/** Passive icon (64×64). */
export const passiveIcon = (file: string) => `${CDN}/${VERSION}/img/passive/${file}`;

/**
 * Riot's official ability preview clip (same files as the official champion pages).
 * championKey is the numeric Data Dragon key ("103" for Ahri). Must match scripts/build-champions.mjs.
 */
export const abilityVideo = (championKey: string, slot: 'P' | 'Q' | 'W' | 'E' | 'R', format: 'webm' | 'mp4') => {
  const k = championKey.padStart(4, '0');
  return `https://d28xe8vt774jo5.cloudfront.net/champion-abilities/${k}/ability_${k}_${slot}1.${format}`;
};
