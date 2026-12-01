/**
 * Picks the Korean particle that matches the last syllable of a word,
 * e.g. withJosa('아리', '와', '과') → '아리와', withJosa('가렌', '와', '과') → '가렌과'.
 */
export function withJosa(word: string, noBatchim: string, batchim: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const hasBatchim = code >= 0 && code <= 11171 && code % 28 !== 0;
  return word + (hasBatchim ? batchim : noBatchim);
}
