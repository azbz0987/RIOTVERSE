import { Expand } from 'lucide-react';
import { memo, useState } from 'react';
import { cn } from '@/lib/cn';
import { splashArt } from '@/lib/ddragon';
import type { SkinEntry } from '@/types/skin';

interface SkinCardProps {
  skin: SkinEntry;
  themeName?: string;
  onOpen: (skin: SkinEntry) => void;
  priority?: boolean;
}

/**
 * Splash-art card. On devices with a mouse the name appears on hover / focus;
 * on touch screens (no hover) it is always visible.
 */
export const SkinCard = memo(function SkinCard({ skin, themeName, onOpen, priority }: SkinCardProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onOpen(skin)}
      aria-label={`${skin.name} 크게 보기`}
      aria-haspopup="dialog"
      className="group relative block aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-surface text-left shadow-card transition-[border-color,box-shadow] duration-base ease-cinematic hover:border-primary/70 hover:shadow-glow-primary focus-visible:border-primary"
    >
      <img
        src={splashArt(skin.championId, skin.num)}
        alt=""
        width={1215}
        height={717}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={cn(
          'absolute inset-0 h-full w-full object-cover object-[center_30%] transition-[transform,opacity] duration-slow ease-cinematic group-hover:scale-110 group-focus-visible:scale-110',
          loaded ? 'opacity-100' : 'opacity-0',
        )}
      />
      {!loaded && <span aria-hidden className="absolute inset-0 animate-pulse bg-surface-raised" />}

      {/* Caption: always on touch screens, revealed on hover / keyboard focus elsewhere */}
      <span
        className={cn(
          'absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-bg/95 via-bg/30 to-transparent p-4 transition-opacity duration-base',
          '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:opacity-100',
        )}
      >
        {themeName && <span className="eyebrow mb-1.5 truncate text-[11px]">{themeName}</span>}
        <span className="truncate text-heading-sm text-text">{skin.name}</span>
        <span className="mt-0.5 truncate text-caption text-text-secondary">{skin.championName}</span>
      </span>

      <span
        aria-hidden
        className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-text/20 bg-bg/50 text-text opacity-0 backdrop-blur-md transition-opacity duration-base group-hover:opacity-100"
      >
        <Expand className="h-4 w-4" />
      </span>
    </button>
  );
});
