import React, { useEffect, useId, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import type { VerifiedVideoPreview } from '@/src/config/siteConfig';

interface VideoPreviewModalProps {
  video: VerifiedVideoPreview | null;
  onClose: () => void;
}

/**
 * Accessible video preview dialog:
 * - Centered width up to 920px, max-height 90dvh, 16px mobile outer inset.
 * - Traps keyboard focus, exits on Escape or visible 44x44 Close button, pauses playback on close,
 *   and returns focus to the triggering style card.
 * - Never autoplays with sound (starts muted after user tap, with visible Unmute/Sound toggle + native controls).
 */
export const VideoPreviewModal: React.FC<VideoPreviewModalProps> = ({ video, onClose }) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    if (!video) return;

    setIsMuted(true);
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus visible close control immediately
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    // Start muted playback inline after user click
    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.muted = true;
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Visible native controls allow manual playback if browser blocks play()
        });
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), video, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (videoRef.current) {
        videoRef.current.pause();
      }
      previousFocusRef.current?.focus();
    };
  }, [video, onClose]);

  if (!video) return null;

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0807]/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="relative flex max-h-[90dvh] w-full max-w-[920px] flex-col overflow-hidden rounded-[20px] border border-[#3A271D] bg-[#17100C]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar: Title + category + Unmute + 44x44 Close */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#3A271D] bg-[#21150F] px-4 py-3 md:px-5">
          <div className="min-w-0">
            <h3
              id={titleId}
              className="truncate text-[16px] leading-[21px] font-bold text-[#F8EFE5] md:text-[18px]"
            >
              {video.title}
            </h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#B9A99B]">
              <span className="truncate">{video.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular shrink-0 text-[#F8EFE5]">
                {video.durationLabel}
              </span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? `Unmute ${video.shortTitle} audio` : `Mute ${video.shortTitle} audio`}
              aria-pressed={!isMuted}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] border border-[#3A271D] bg-[#17100C] px-3 text-[13px] font-semibold text-[#F8EFE5] transition-colors duration-[160ms] hover:border-[#FF780A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#21150F] cursor-pointer"
            >
              {isMuted ? (
                <>
                  <VolumeX className="h-4 w-4 text-[#FF780A]" aria-hidden="true" />
                  <span>Unmute</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-[#FF780A]" aria-hidden="true" />
                  <span>Sound on</span>
                </>
              )}
            </button>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={`Close ${video.shortTitle} preview`}
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[12px] border border-[#3A271D] bg-[#17100C] text-[#F8EFE5] transition-colors duration-[160ms] hover:border-[#FF780A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#21150F] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Video stage — constrained so native controls are never clipped inside 90dvh */}
        <div className="flex min-h-0 flex-1 items-center justify-center bg-black">
          <video
            ref={videoRef}
            key={video.id}
            src={video.videoSrc}
            poster={video.posterSrc}
            controls
            playsInline
            muted={isMuted}
            preload="metadata"
            onVolumeChange={(e) => {
              const target = e.currentTarget;
              setIsMuted(target.muted || target.volume === 0);
            }}
            className="max-h-[calc(90dvh-140px)] w-full bg-black object-contain"
          />
        </div>

        {/* Brief factual caption */}
        <div className="shrink-0 border-t border-[#3A271D] bg-[#17100C] px-4 py-3 md:px-5">
          <p className="text-[13px] leading-[19px] text-[#B9A99B]">{video.description}</p>
        </div>
      </div>
    </div>
  );
};
