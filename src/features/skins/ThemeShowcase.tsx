import { cn } from '@/lib/cn';
import { splashArt } from '@/lib/ddragon';
import { FEATURED_THEMES, SKINS } from '@/lib/skins';

const skinById = new Map(SKINS.map((s) => [s.id, s]));

interface ThemeShowcaseProps {
  activeTheme: number | null;
  onSelect: (themeId: number) => void;
}

/**
 * "스킨 테마 소개": the largest skin lines with their official description.
 * Each card is also a shortcut that applies that theme filter.
 */
export function ThemeShowcase({ activeTheme, onSelect }: ThemeShowcaseProps) {
  return (
    <ul className="relative -mx-gutter flex snap-x scroll-px-gutter gap-4 overflow-x-auto px-gutter pb-3 [scrollbar-width:thin] md:gap-5">
      {FEATURED_THEMES.map((theme) => {
        const cover = theme.cover ? skinById.get(theme.cover) : undefined;
        const active = theme.id === activeTheme;
        return (
          <li key={theme.id} className="w-[17rem] shrink-0 snap-start md:w-[19rem]">
            <button
              type="button"
              onClick={() => onSelect(theme.id)}
              aria-pressed={active}
              className={cn(
                'group relative flex h-full w-full flex-col overflow-hidden rounded-lg border bg-surface text-left transition-[border-color,box-shadow] duration-base',
                active ? 'border-primary shadow-glow-primary' : 'border-border hover:border-primary/60',
              )}
            >
              <span className="relative block aspect-[16/9] overflow-hidden">
                {cover && (
                  <img
                    src={splashArt(cover.championId, cover.num)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-slow ease-cinematic group-hover:scale-105"
                  />
                )}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />
                <span className="text-data absolute right-3 top-3 rounded-sm bg-bg/60 px-2 py-0.5 text-data-sm text-text backdrop-blur-md">
                  {theme.count}종
                </span>
              </span>
              <span className="flex flex-1 flex-col gap-2 p-4 pt-1">
                <span className="text-heading-sm text-text">{theme.name}</span>
                {theme.description && (
                  <span className="line-clamp-3 text-body-sm text-text-secondary">{theme.description}</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
