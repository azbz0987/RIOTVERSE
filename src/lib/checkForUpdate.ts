/**
 * GitHub Pages tells browsers to cache index.html for 10 minutes, so right after a
 * deploy a visitor can keep running the previous build. On load (production only),
 * fetch the current index.html bypassing the cache, and if it points at a different
 * bundle, reload once to pick up the new version.
 */
const RELOAD_FLAG = 'riotverse:reloaded-for';

export async function checkForUpdate() {
  try {
    const current = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/index-"]')?.src;
    if (!current) return;

    const res = await fetch(`${import.meta.env.BASE_URL}index.html`, { cache: 'no-store' });
    if (!res.ok) return;
    const latest = (await res.text()).match(/assets\/index-[\w-]+\.js/)?.[0];
    if (!latest || current.endsWith(latest)) return;

    // Guard against a reload loop if the CDN is still propagating.
    if (sessionStorage.getItem(RELOAD_FLAG) === latest) return;
    sessionStorage.setItem(RELOAD_FLAG, latest);
    window.location.reload();
  } catch {
    // Offline or storage blocked: keep the running version.
  }
}
