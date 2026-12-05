import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface MediaLightboxProps {
  open: boolean;
  src: string;
  alt: string;
  title: string;
  caption?: string;
  onClose: () => void;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');
  return Array.from(container.querySelectorAll<HTMLElement>(selector));
}

export const MediaLightbox: React.FC<MediaLightboxProps> = ({
  open,
  src,
  alt,
  title,
  caption,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the accessible close button when dialog opens
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = getFocusableElements(dialogRef.current);
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-lightbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060403]/92 p-3 backdrop-blur-md sm:p-8"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="relative flex max-h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#F5D6B8]/18 bg-[#120D0A] shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#F5D6B8]/10 bg-[#18110D] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h3
              id="media-lightbox-title"
              className="truncate text-sm font-semibold text-[#FBF4EB] sm:text-base"
            >
              {title}
            </h3>
            {caption && <p className="mt-0.5 truncate text-xs text-[#CBB7A4]">{caption}</p>}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${title} preview`}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#F5D6B8]/18 bg-[#0E0A08] text-[#FBF4EB] transition-colors hover:border-[#F97316]/60 hover:text-[#FDBA74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-auto bg-[#090706] p-3 sm:p-5">
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            className="mx-auto max-h-[76dvh] w-auto max-w-full rounded-lg border border-[#F5D6B8]/10 object-contain"
          />
        </div>
      </div>
    </div>
  );
};
