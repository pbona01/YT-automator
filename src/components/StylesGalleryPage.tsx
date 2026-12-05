import React, { useMemo, useState } from 'react';
import { ArrowLeft, Play, Search, X } from 'lucide-react';
import { SiteHeader } from '@/src/components/SiteHeader';
import { FinalCtaAndFooter } from '@/src/components/FinalCtaAndFooter';
import { VideoPreviewModal } from '@/src/components/VideoPreviewModal';
import {
  SITE_CONFIG,
  type CheckoutPlanId,
  type VerifiedVideoPreview,
} from '@/src/config/siteConfig';
import {
  buildPlayButtonLabel,
  filterVideoPreviews,
  getPreviewCategories,
} from '@/src/lib/previewGalleryLogic';
import { cn } from '@/src/lib/utils';

interface StylesGalleryPageProps {
  onNavigate: (url: string) => void;
  onOpenCheckout: (plan?: CheckoutPlanId) => void;
  supportEmail: string;
  supportWhatsapp: string;
}

export const StylesGalleryPage: React.FC<StylesGalleryPageProps> = ({
  onNavigate,
  onOpenCheckout,
  supportEmail,
  supportWhatsapp,
}) => {
  const { videos, catalogHonestyNote } = SITE_CONFIG.previews;
  const categories = useMemo(() => getPreviewCategories(videos), [videos]);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeVideo, setActiveVideo] = useState<VerifiedVideoPreview | null>(null);

  const filteredVideos = useMemo(
    () => filterVideoPreviews(videos, selectedCategory, searchQuery),
    [videos, selectedCategory, searchQuery]
  );

  const hasActiveFilters = selectedCategory !== 'All' || searchQuery.trim().length > 0;

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0807] text-[#F8EFE5]">
      <SiteHeader onOpenCheckout={onOpenCheckout} />

      <main className="flex-1 py-[36px] md:py-[56px]">
        <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] pr-2 text-[14px] font-semibold text-[#B9A99B] transition-colors duration-[160ms] hover:text-[#F8EFE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807]"
          >
            <ArrowLeft className="h-4 w-4 text-[#FF780A]" aria-hidden="true" />
            <span>Back to home</span>
          </a>

          <div className="mt-4 max-w-[720px]">
            <p className="text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#FF780A] uppercase md:text-[12px]">
              PUBLIC PREVIEW GALLERY
            </p>
            <h1 className="mt-[10px] text-[32px] leading-[36px] font-extrabold tracking-[-0.04em] text-[#F8EFE5] md:text-[44px] md:leading-[49px]">
              Verified style previews
            </h1>
            <p className="mt-[12px] text-[15px] leading-[23px] text-[#B9A99B] md:text-[16px] md:leading-[25px]">
              {catalogHonestyNote}
            </p>
          </div>

          {/* Search & Category Filter Controls (off homepage, strictly on /styles gallery) */}
          <div className="mt-7 flex flex-col gap-4 border-y border-[#3A271D] py-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-[380px]">
                <label htmlFor="preview-search" className="sr-only">
                  Search previews
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#B9A99B]"
                  aria-hidden="true"
                />
                <input
                  id="preview-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by title or style..."
                  className="min-h-[48px] w-full rounded-[12px] border border-[#3A271D] bg-[#17100C] py-2 pr-10 pl-10 text-[15px] text-[#F8EFE5] placeholder-[#B9A99B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute top-1/2 right-1 inline-flex h-[40px] w-[40px] -translate-y-1/2 items-center justify-center rounded-[8px] text-[#B9A99B] hover:text-[#F8EFE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <p className="font-mono-tabular text-[13px] text-[#B9A99B]" aria-live="polite">
                  Showing {filteredVideos.length} of {videos.length} previews
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-[#3A271D] bg-[#17100C] px-3.5 text-[13px] font-semibold text-[#F8EFE5] transition-colors duration-[160ms] hover:border-[#FF780A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            {/* Category filter chips */}
            <div
              role="group"
              aria-label="Filter previews by category"
              className="flex flex-wrap items-center gap-2"
            >
              {categories.map((cat) => {
                const selected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      'inline-flex min-h-[44px] items-center justify-center rounded-[10px] border px-3.5 text-[13px] font-semibold transition-colors duration-[160ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] cursor-pointer',
                      selected
                        ? 'border-[#FF780A] bg-[#FF780A] text-[#150A05]'
                        : 'border-[#3A271D] bg-[#17100C] text-[#F8EFE5] hover:border-[#6A4A37] hover:bg-[#21150F]'
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grid or Clear No-Results State */}
          {filteredVideos.length > 0 ? (
            <div className="mt-7 grid grid-cols-2 gap-[12px] md:gap-[16px] lg:grid-cols-3 xl:gap-[20px]">
              {filteredVideos.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => setActiveVideo(video)}
                  aria-label={buildPlayButtonLabel(video.shortTitle)}
                  className="group flex flex-col rounded-[14px] border border-[#3A271D] bg-[#17100C] p-[6px] text-left transition-colors duration-[160ms] ease-out hover:border-[#6A4A37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] md:rounded-[16px] md:p-[10px] cursor-pointer"
                >
                  <div className="relative aspect-video w-full overflow-hidden rounded-[9px] bg-[#0B0807] md:rounded-[11px]">
                    <img
                      src={video.posterSrc}
                      alt=""
                      referrerPolicy="no-referrer"
                      loading="lazy"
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
          ) : (
            <div className="mt-8 rounded-[16px] border border-[#3A271D] bg-[#17100C] p-8 text-center">
              <p className="text-[18px] font-bold text-[#F8EFE5]">
                No previews match your current filter.
              </p>
              <p className="mt-2 text-[14px] text-[#B9A99B]">
                Try a different search term or reset filters to view all {videos.length} real
                previews.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-[12px] bg-[#FF780A] px-5 text-[14px] font-bold text-[#150A05] transition-colors duration-[160ms] hover:bg-[#FF963B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#17100C] cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </main>

      <FinalCtaAndFooter
        onNavigate={onNavigate}
        supportEmail={supportEmail}
        supportWhatsapp={supportWhatsapp}
      />

      <VideoPreviewModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </div>
  );
};
