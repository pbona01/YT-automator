import React, { useEffect } from 'react';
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
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060403]/90 p-4 backdrop-blur-md sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#F5D6B8]/18 bg-[#120D0A] shadow-[0_32px_100px_rgba(0,0,0,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#F5D6B8]/10 bg-[#18110D] px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-[#FBF4EB] sm:text-base">{title}</h3>
            {caption && <p className="mt-0.5 truncate text-xs text-[#B8A392]">{caption}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#F5D6B8]/15 bg-[#0E0A08] text-[#FBF4EB] transition-colors hover:border-[#F97316]/50 hover:text-[#FDBA74] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-auto bg-[#090706] p-3 sm:p-5">
          <img
            src={src}
            alt={alt}
            className="mx-auto max-h-[76vh] w-auto max-w-full rounded-lg border border-[#F5D6B8]/10 object-contain"
          />
        </div>
      </div>
    </div>
  );
};
