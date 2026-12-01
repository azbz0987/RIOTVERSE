import { useEffect, useState } from 'react';
import { loadChampionDetail } from '@/lib/champions';
import type { ChampionDetail } from '@/types/champion';

type State =
  | { status: 'loading' }
  | { status: 'ready'; champion: ChampionDetail }
  | { status: 'not-found' }
  | { status: 'error' };

/** Loads one champion's detail JSON for the dynamic /champions/:id route. */
export function useChampionDetail(id: string | undefined): State {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    if (!id) {
      setState({ status: 'not-found' });
      return;
    }
    let cancelled = false; // ignore a stale response after fast navigation
    setState({ status: 'loading' });
    loadChampionDetail(id)
      .then((champion) => {
        if (!cancelled) setState(champion ? { status: 'ready', champion } : { status: 'not-found' });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return state;
}
