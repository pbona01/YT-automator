import React, { useState } from 'react';
import { CheckCircle2, Expand, Film, RefreshCw } from 'lucide-react';
import { FastVideoPlayer } from '@/src/components/FastVideoPlayer';
import { MediaLightbox } from '@/src/components/MediaLightbox';
import { SITE_CONFIG } from '@/src/config/siteConfig';
import {
  INITIAL_PREVIEW_STATE,
  buildCloseButtonLabel,
  buildPlayButtonLabel,
  closeImageLightbox,
  closeVideoPreview,
  openImageLightbox,
  openVideoPreview,
} from '@/src/lib/previewGalleryLogic';

const SCENE_VARIATIONS = [
  'Scene 04 — Mason & Vance corridor frame with callout arrows (Approved)',
  'Scene 07 — Evidence board with red string & dossier stamp (Regenerated v2)',
  'Scene 08 — Ore-to-iron animated infographic sequence (Approved)',
];

export const StoryboardSpotlightSection: React.FC = () => {
  const { eyebrow, headline, description, videos, stills, catalogHonestyNote } =
    SITE_CONFIG.previews;
  const [previewState, setPreviewState] = useState(INITIAL_PREVIEW_STATE);
  const [sceneVariationIdx, setSceneVariationIdx] = useState(0);
  const [lightboxMedia, setLightboxMedia] = useState<{
    src: string;
    alt: string;
    title: string;
    caption: string;
  } | null>(null);

  const handleOpenLightbox = (media: {
    src: string;
    alt: string;
    title: string;
    caption: string;
  }) => {
    setPreviewState(openImageLightbox());
    setLightboxMedia(media);
  };

  const handleCloseLightbox = () => {
    setLightboxMedia(null);
    setPreviewState((prev) => closeImageLightbox(prev));
  };

  return (
    <section
      id="previews"
      className="relative overflow-hidden border-t border-[#F5D6B8]/[0.08] bg-[#110C09] py-16 sm:py-24 lg:py-28"
    >
      {/* Subtle warm ambient spotlight */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C2410C]/12 blur-[150px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[#FB923C]">{eyebrow}</p>
          <h2 className="mt-3 text-balance text-3xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
            {headline}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#D8C7B7] sm:text-lg">
            {description}
          </p>
        </div>

        {/* Verified Real Video Previews — 2 real cards, no swipe carousel, one preview plays at a time */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-2">
          {videos.map((clip) => {
            const isActive = previewState.activeVideoId === clip.id;
            return (
              <article
                key={clip.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#F5D6B8]/14 bg-[#17110D] shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
              >
                {/* Reserved 16:9 frame prevents layout shift */}
                <div className="aspect-video w-full overflow-hidden border-b border-[#F5D6B8]/10 bg-black">
                  <FastVideoPlayer
                    src={clip.videoSrc}
                    poster={clip.posterSrc}
                    title={clip.shortTitle}
                    playLabel={buildPlayButtonLabel(clip.shortTitle)}
                    closeLabel={buildCloseButtonLabel(clip.shortTitle)}
                    durationLabel={clip.durationLabel}
                    isOpen={isActive}
                    onOpen={() => setPreviewState((prev) => openVideoPreview(prev, clip.id))}
                    onClose={() => setPreviewState((prev) => closeVideoPreview(prev, clip.id))}
                  />
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  {/* Unboxed clean metadata with typographic separators */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#CBB7A4]">
                    <span className="font-semibold text-[#FB923C]">{clip.category}</span>
                    <span aria-hidden="true" className="text-[#7D6A5C]">
                      ·
                    </span>
                    <span className="font-mono-tabular">{clip.durationLabel}</span>
                    <span aria-hidden="true" className="text-[#7D6A5C]">
                      ·
                    </span>
                    <span>{clip.formatLabel}</span>
                  </div>

                  <h3 className="mt-2.5 text-xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-2xl">
                    {clip.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#D8C7B7]">
                    {clip.description}
                  </p>

                  <p className="mt-4 inline-flex items-center gap-1.5 border-t border-[#F5D6B8]/10 pt-3.5 text-xs text-[#CBB7A4]">
                    <Film className="h-3.5 w-3.5 shrink-0 text-[#FB923C]" aria-hidden="true" />
                    <span>
                      {isActive
                        ? 'Playing inline muted — use Unmute or player controls for audio.'
                        : 'Poster preview loaded — click Play to stream MP4 inline.'}
                    </span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Storyboard & Style Reaping Proof Captures (preserves #storyboard anchor, zero duplicate videos) */}
        <div id="storyboard" className="mt-10 scroll-mt-24 pt-2 sm:mt-12">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[#FB923C] sm:text-sm">
                Visual Storyboard &amp; Direction Captures
              </p>
              <h3 className="mt-1 text-xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-2xl">
                Inspect scenes and style pacing before you render
              </h3>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
            {stills.map((still, idx) => {
              const isStoryboardSheet = idx === 1;
              return (
                <article
                  key={still.id}
                  className="flex flex-col rounded-2xl border border-[#F5D6B8]/12 bg-[#16100C] p-5 sm:p-6"
                >
                  <p className="font-mono-tabular text-xs font-semibold text-[#FB923C]">
                    {still.step}
                  </p>
                  <h4 className="mt-2 text-lg font-bold tracking-[-0.012em] text-[#FBF4EB] sm:text-xl">
                    {still.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBB7A4]">{still.summary}</p>

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() =>
                        handleOpenLightbox({
                          src: still.mediaSrc,
                          alt: still.mediaAlt,
                          title: `${still.step} — ${still.title}`,
                          caption: still.summary,
                        })
                      }
                      aria-label={`Inspect ${still.title} full-size`}
                      className="group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#F5D6B8]/15 bg-[#0D0907] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
                    >
                      <img
                        src={still.mediaSrc}
                        alt={still.mediaAlt}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute right-2.5 bottom-2.5 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#F5D6B8]/25 bg-[#090706]/90 px-3 py-1 text-xs font-medium text-[#FBF4EB] transition-colors group-hover:border-[#F97316]/60 group-hover:text-[#FDBA74]"
                      >
                        <Expand className="h-3.5 w-3.5" />
                        <span>Inspect full size</span>
                      </span>
                    </button>
                    <p className="mt-2 text-xs leading-relaxed text-[#B8A392]">{still.caption}</p>
                  </div>

                  {isStoryboardSheet ? (
                    <div className="mt-4 flex flex-col gap-3 border-t border-[#F5D6B8]/10 pt-4">
                      <p aria-live="polite" className="text-xs leading-relaxed text-[#D8C7B7]">
                        {SCENE_VARIATIONS[sceneVariationIdx]}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setSceneVariationIdx((prev) => (prev + 1) % SCENE_VARIATIONS.length)
                        }
                        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-[#F97316]/40 bg-[#EA580C]/15 px-3.5 text-xs font-semibold text-[#FDBA74] transition-colors hover:bg-[#EA580C]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Regenerate scene preview</span>
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 flex items-start gap-2 border-t border-[#F5D6B8]/10 pt-4 text-xs leading-relaxed text-[#CBB7A4]">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#FB923C]"
                        aria-hidden="true"
                      />
                      <span>
                        Builds an original visual direction from an authorized reference without
                        copying footage.
                      </span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* Transparent catalog scope note — no fake "Browse all 47 styles" CTA */}
        <p className="mt-8 border-t border-[#F5D6B8]/10 pt-5 text-xs leading-relaxed text-[#CBB7A4] sm:text-sm">
          {catalogHonestyNote}
        </p>
      </div>

      <MediaLightbox
        open={Boolean(lightboxMedia)}
        src={lightboxMedia?.src || ''}
        alt={lightboxMedia?.alt || ''}
        title={lightboxMedia?.title || ''}
        caption={lightboxMedia?.caption}
        onClose={handleCloseLightbox}
      />
    </section>
  );
};
