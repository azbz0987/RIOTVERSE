const CDN = 'https://ddragon.leagueoflegends.com/cdn/img/champion';

/** Portrait loading-screen art (308×560). */
export const loadingArt = (championId: string, skinNum = 0) => `${CDN}/loading/${championId}_${skinNum}.jpg`;

/** Wide splash art (1215×717). */
export const splashArt = (championId: string, skinNum = 0) => `${CDN}/splash/${championId}_${skinNum}.jpg`;
