import React, { useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface FastVideoPlayerProps {
  src: string;
  poster: string;
  title: string;
  playLabel?: string;
  closeLabel?: string;
  durationLabel?: string;
  className?: string;
  eagerPoster?: boolean;
  isOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

/**
 * Poster-first click-to-play inline video facade:
 * - Zero MP4 bytes download on initial page load and zero autoplay on scroll.
 * - Starts muted after explicit user click (never autoplays with sound) with visible controls.
 * - Supports controlled single-active playback, Escape-to-close, pause-on-close, and focus return.
 */
export const FastVideoPlayer: React.FC<FastVideoPlayerProps> = ({
  src,
  poster,
  title,
  playLabel,
  closeLabel,
  durationLabel,
  className,
  eagerPoster = false,
  isOpen: controlledOpen,
  onOpen,
  onClose,
}) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const shouldRestoreFocusRef = useRef(false);

  const isControlled = typeof controlledOpen === 'boolean';
  const isPlaying = isControlled ? controlledOpen : internalOpen;

  const resolvedPlayLabel = playLabel || `Play ${title} preview`;
  const resolvedCloseLabel = closeLabel || `Close ${title} preview`;

  const handleOpen = () => {
    setIsMuted(true);
    if (isControlled) {
      onOpen?.();
    } else {
      setInternalOpen(true);
    }
  };

  const handleClose = (restoreFocus = true) => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    shouldRestoreFocusRef.current = restoreFocus;
    if (isControlled) {
      onClose?.();
    } else {
      setInternalOpen(false);
    }
  };

  // Start muted inline playback once opened by user click, and pause on unmount/close
  useEffect(() => {
    if (!isPlaying) {
      if (shouldRestoreFocusRef.current) {
        shouldRestoreFocusRef.current = false;
        triggerBtnRef.current?.focus();
      }
      return;
    }

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.muted = true;
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If headless/browser blocks play, visible native controls let the user play manually
        });
      }
    }

    // Move focus to the visible Close control for keyboard accessibility
    closeBtnRef.current?.focus();

    return () => {
      if (videoEl) {
        videoEl.pause();
      }
    };
  }, [isPlaying]);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  if (isPlaying) {
    return (
      <div
        role="region"
        aria-label={`${title} video player`}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            handleClose(true);
          }
        }}
        className={cn('relative h-full w-full overflow-hidden bg-black', className)}
      >
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          controls
          playsInline
          muted={isMuted}
          preload="metadata"
          onVolumeChange={(e) => {
            const target = e.currentTarget;
            setIsMuted(target.muted || target.volume === 0);
          }}
          className="h-full w-full bg-black object-contain"
        />

        {/* Accessible floating controls (44px touch targets) — leaves bottom native controls unobstructed */}
        <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? `Unmute ${title} audio` : `Mute ${title} audio`}
            aria-pressed={!isMuted}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#F5D6B8]/25 bg-[#140E0A]/90 px-3 text-xs font-medium text-[#FBF4EB] shadow-lg backdrop-blur-sm transition-colors hover:border-[#F97316]/70 hover:text-[#FDBA74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
          >
            {isMuted ? (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                <span>Unmute</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                <span>Sound on</span>
              </>
            )}
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => handleClose(true)}
            aria-label={resolvedCloseLabel}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-[#F5D6B8]/25 bg-[#140E0A]/90 px-2.5 text-xs font-medium text-[#FBF4EB] shadow-lg backdrop-blur-sm transition-colors hover:border-[#F97316]/70 hover:text-[#FDBA74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      ref={triggerBtnRef}
      type="button"
      onClick={handleOpen}
      aria-label={resolvedPlayLabel}
      className={cn(
        'group relative block h-full w-full overflow-hidden bg-[#0A0706] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-inset cursor-pointer',
        className
      )}
    >
      <img
        src={poster}
        alt=""
        referrerPolicy="no-referrer"
        loading={eagerPoster ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15 transition-opacity duration-200 group-hover:from-black/70"
        aria-hidden="true"
      />
      <span
        className="absolute top-1/2 left-1/2 inline-flex min-h-12 min-w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-2 rounded-full border border-[#FDBA74]/55 bg-[#EA580C]/95 px-4 text-xs font-semibold text-[#FFF9F4] shadow-[0_10px_30px_rgba(234,88,12,0.45)] transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#F97316] sm:min-h-14 sm:px-5 sm:text-sm"
        aria-hidden="true"
      >
        <Play className="h-4 w-4 shrink-0 fill-current sm:h-5 sm:w-5" />
        <span>Play preview</span>
      </span>
      {durationLabel && (
        <span
          aria-hidden="true"
          className="font-mono-tabular absolute right-3 bottom-3 rounded-md border border-[#F5D6B8]/25 bg-[#090706]/90 px-2.5 py-1 text-xs font-medium text-[#FBF4EB]"
        >
          {durationLabel}
        </span>
      )}
    </button>
  );
};
