import { useEffect } from 'react';

/** Sets the browser tab title as "<title> · RIOTVERSE". */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · RIOTVERSE` : 'RIOTVERSE';
  }, [title]);
}
