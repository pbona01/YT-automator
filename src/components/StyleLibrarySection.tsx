import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { VideoPreviewModal } from '@/src/components/VideoPreviewModal';
import { SITE_CONFIG, type VerifiedVideoPreview } from '@/src/config/siteConfig';
import { buildPlayButtonLabel } from '@/src/lib/previewGalleryLogic';

/**
 * Featured Style Library (#styles):
 * - Directly follows the Hero, separated by a 1px warm border.
 * - Because only 2 verified public MP4 previews exist in the repo, renders a centered
 *   2-card grid capped at 700px on desktop and kept side-by-side (grid-cols-2) on mobile.
 * - Each card is a single accessible button trigger (no nested buttons); zero MP4 requests
 *   fire until a card is tapped, opening VideoPreviewModal.
 * - Omits "Browse all 47 styles" CTA because 47 public catalog entries do not exist in the repo.
 */
export const StyleLibrarySection: React.FC = () => {
  const { eyebrow, headline, description, videos, catalogHonestyNote } = SITE_CONFIG.previews;
  const [activeVideo, setActiveVideo] = useState<VerifiedVideoPreview | null>(null);

  return (
    <section
      id="styles"
      className="relative scroll-mt-[76px] border-t border-[#3A271D] pt-[32px] pb-[48px] md:scroll-mt-[80px] md:pt-[40px] md:pb-[64px] lg:scroll-mt-[84px] lg:pb-[72px] xl:scroll-mt-[88px] xl:pt-[48px] xl:pb-[88px]"
    >
      {/* Preserve #previews alias for any existing links */}
      <span id="previews" className="sr-only" aria-hidden="true" />

      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 lg:px-8">
        {/* Centered Header */}
        <div className="mx-auto max-w-[680px] text-center">
          <p className="text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#FF780A] uppercase md:text-[12px]">
            {eyebrow}
          </p>
          <h2 className="mt-[10px] text-[30px] leading-[34px] font-extrabold tracking-[-0.03em] text-[#F8EFE5] md:text-[36px] md:leading-[41px] lg:text-[40px] lg:leading-[45px] xl:text-[44px] xl:leading-[49px]">
            {headline}
          </h2>
          <p className="mt-[10px] text-[15px] leading-[23px] text-[#B9A99B] md:text-[16px] md:leading-[25px] lg:leading-[26px] xl:text-[17px] xl:leading-[27px]">
            {description}
          </p>
        </div>

        {/* 2 verified public previews: centered max-w-[700px] desktop, side-by-side 2-col on mobile including 320px */}
        <div className="mx-auto mt-[20px] grid max-w-[700px] grid-cols-2 gap-[12px] md:mt-[28px] md:gap-[16px] xl:gap-[20px]">
          {videos.map((video) => (
            <button
              key={video.id}
              type="button"
              onClick={() => setActiveVideo(video)}
              aria-label={buildPlayButtonLabel(video.shortTitle)}
              className="group flex flex-col rounded-[14px] border border-[#3A271D] bg-[#17100C] p-[6px] text-left transition-colors duration-[160ms] ease-out hover:border-[#6A4A37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] md:rounded-[16px] md:p-[10px] cursor-pointer"
            >
              {/* 16:9 poster with object-cover, translucent near-black play circle, bottom-right duration pill */}
              <div className="relative aspect-video w-full overflow-hidden rounded-[9px] bg-[#0B0807] md:rounded-[11px]">
                <img
                  src={video.posterSrc}
                  alt=""
                  referrerPolicy="no-referrer"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 inline-flex h-[44px] w-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F8EFE5]/25 bg-[#0B0807]/80 text-[#F8EFE5] transition-colors duration-[160ms] group-hover:border-[#FF780A] group-hover:bg-[#FF780A] group-hover:text-[#150A05] md:h-[48px] md:w-[48px]"
                >
                  <Play className="ml-0.5 h-4 w-4 fill-current md:h-5 md:w-5" />
                </span>
                {video.durationLabel && (
                  <span
                    aria-hidden="true"
                    className="font-mono-tabular absolute right-[7px] bottom-[7px] rounded-[6px] bg-[#0B0807]/88 px-1.5 py-1 text-[11px] leading-none font-semibold text-[#F8EFE5]"
                  >
                    {video.durationLabel}
                  </span>
                )}
              </div>

              {/* Card Title (2 lines reserved, never truncated) + muted category label */}
              <div className="flex flex-1 flex-col px-1 pt-2.5 pb-1 md:px-1.5 md:pt-3 md:pb-1.5">
                <span className="font-display block min-h-[34px] text-[13px] leading-[17px] font-bold text-[#F8EFE5] md:min-h-[44px] md:text-[17px] md:leading-[22px]">
                  {video.title}
                </span>
                <span className="mt-1 block text-[11px] leading-[15px] text-[#B9A99B] md:text-[12px] md:leading-[16px]">
                  {video.category}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Honest catalog scope note (Browse CTA omitted until a verified public library exists) */}
        <p className="mx-auto mt-6 max-w-[620px] text-center text-[13px] leading-[19px] text-[#B9A99B]">
          {catalogHonestyNote}
        </p>
      </div>

      <VideoPreviewModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
};
