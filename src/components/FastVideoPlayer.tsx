import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface FastVideoPlayerProps {
  src: string;
  poster: string;
  title: string;
  durationLabel?: string;
  className?: string;
  eagerPoster?: boolean;
}

/**
 * Click-to-play video facade: renders a lightweight WebP poster until clicked so
 * zero video bytes download on initial page load, then immediately streams MP4 playback.
 */
export const FastVideoPlayer: React.FC<FastVideoPlayerProps> = ({
  src,
  poster,
  title,
  durationLabel,
  className,
  eagerPoster = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  if (isPlaying) {
    return (
      <div className={cn('relative h-full w-full bg-black', className)}>
        <video
          src={src}
          poster={poster}
          controls
          autoPlay
          playsInline
          preload="auto"
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setIsPlaying(true)}
      aria-label={`Play video: ${title}`}
      className={cn(
        'group relative block h-full w-full overflow-hidden bg-black text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer',
        className
      )}
    >
      <img
        src={poster}
        alt={title}
        loading={eagerPoster ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/15 transition-opacity duration-200 group-hover:from-black/55"
        aria-hidden="true"
      />
      <span
        className="absolute top-1/2 left-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#FDBA74]/50 bg-[#EA580C]/95 text-[#FFF9F4] shadow-[0_10px_30px_rgba(234,88,12,0.5)] transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#F97316] sm:h-14 sm:w-14"
        aria-hidden="true"
      >
        <Play className="ml-0.5 h-5 w-5 fill-current sm:h-6 sm:w-6" />
      </span>
      {durationLabel && (
        <span className="font-mono-tabular absolute right-2.5 bottom-2.5 rounded-md border border-[#F5D6B8]/20 bg-[#090706]/85 px-2 py-0.5 text-[11px] font-medium text-[#FBF4EB] backdrop-blur-sm">
          {durationLabel}
        </span>
      )}
    </button>
  );
};
