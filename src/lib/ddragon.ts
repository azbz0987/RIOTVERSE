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
