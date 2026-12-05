import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface MediaLightboxProps {
  open: boolean;
  src: string;
  alt: string;
  title: string;
  caption?: string;
  onClose: () => void;
}

export const MediaLightbox: React.FC<MediaLightboxProps> = ({
  open,
  src,
  alt,
  title,
  caption,
  onClose,
}) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0807]/92 p-4"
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
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#3A271D] bg-[#21150F] px-4 py-3 md:px-5">
          <div className="min-w-0">
            <h3 id={titleId} className="truncate text-[16px] font-bold text-[#F8EFE5] md:text-[18px]">
              {title}
            </h3>
            {caption && (
              <p className="mt-0.5 line-clamp-2 text-[12px] leading-[17px] text-[#B9A99B]">
                {caption}
              </p>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${title} preview`}
            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[12px] border border-[#3A271D] bg-[#17100C] text-[#F8EFE5] transition-colors duration-[160ms] hover:border-[#FF780A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#21150F] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-[#0B0807] p-3 md:p-5">
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            className="max-h-[74dvh] w-auto max-w-full rounded-[12px] border border-[#3A271D] object-contain"
          />
        </div>
      </div>
    </div>
  );
};
