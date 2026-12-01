import { VideoOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { abilityVideo } from '@/lib/ddragon';
import type { VideoFormat } from '@/types/champion';

interface AbilityVideoProps {
  championKey: string;
  slot: 'P' | 'Q' | 'W' | 'E' | 'R';
  formats: VideoFormat[];
  /** Used for the accessible label, e.g. "현혹의 구슬". */
  abilityName: string;
  className?: string;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Short muted loop of Riot's official ability clip.
 * Only the selected ability's clip is mounted, so one file loads at a time (~1–7 MB, webm first).
 * With reduced motion it does not autoplay and shows controls instead.
 */
export function AbilityVideo({ championKey, slot, formats, abilityName, className }: AbilityVideoProps) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = prefersReducedMotion();

  // Pause while scrolled out of view to save battery / bandwidth.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduced) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduced]);

  const frame = cn('relative aspect-video w-full overflow-hidden rounded-md border border-border bg-bg', className);

  if (formats.length === 0 || status === 'error') {
    return (
      <div className={cn(frame, 'flex flex-col items-center justify-center gap-2 border-dashed text-center')}>
        <VideoOff className="h-6 w-6 text-text-muted" aria-hidden />
        <p className="px-6 text-caption text-text-muted">이 스킬은 공식 미리보기 영상이 없어요.</p>
      </div>
    );
  }

  return (
    <div className={frame}>
      {status === 'loading' && (
        <div aria-hidden className="absolute inset-0 overflow-hidden bg-surface">
          <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-primary/[0.06] to-transparent" />
        </div>
      )}
      <video
        ref={videoRef}
        aria-label={`${abilityName} 스킬 미리보기 영상`}
        autoPlay={!reduced}
        controls={reduced}
        muted
        loop
        playsInline
        preload="auto"
        onCanPlay={() => setStatus('ready')}
        onError={() => setStatus('error')}
        className={cn(
          'h-full w-full object-cover transition-opacity duration-slow',
          status === 'ready' ? 'opacity-100' : 'opacity-0',
        )}
      >
        {formats.map((f) => (
          <source
            key={f}
            src={abilityVideo(championKey, slot, f)}
            type={`video/${f}`}
            // The <video> error event does not fire for failed <source>s; catch it on the last one.
            onError={f === formats.at(-1) ? () => setStatus('error') : undefined}
          />
        ))}
      </video>
      <span className="pointer-events-none absolute bottom-2 right-2 rounded-sm bg-bg/70 px-1.5 py-0.5 font-data text-[10px] tracking-wider text-text-secondary backdrop-blur-sm">
        PREVIEW
      </span>
    </div>
  );
}
