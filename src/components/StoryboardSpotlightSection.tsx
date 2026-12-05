import React, { useState } from 'react';
import { CheckCircle2, Expand, RefreshCw } from 'lucide-react';
import { MediaLightbox } from '@/src/components/MediaLightbox';
import { SITE_CONFIG } from '@/src/config/siteConfig';

const SCENE_VARIATIONS = [
  'Scene 04 — Mason & Vance corridor frame with callout arrows (Approved)',
  'Scene 07 — Evidence board with red string & dossier stamp (Regenerated v2)',
  'Scene 08 — Ore-to-iron animated infographic sequence (Approved)',
];

/**
 * Genuine Workspace & Storyboard Proof (#storyboard):
 * - 55/45 media/text split on desktop; text then media on mobile.
 * - Preserves the genuine local workspace screenshot at its natural 1918x915 ratio with enlargement.
 * - Keeps the 2 real workflow captures (Style Reaping + Storyboard Scene Sheet) without duplicating MP4s.
 */
export const StoryboardSpotlightSection: React.FC = () => {
  const { workspaceScreenshot } = SITE_CONFIG.hero.media;
  const { stills } = SITE_CONFIG.previews;
  const [sceneVariationIdx, setSceneVariationIdx] = useState(0);
  const [lightboxMedia, setLightboxMedia] = useState<{
    src: string;
    alt: string;
    title: string;
    caption: string;
  } | null>(null);

  return (
    <section
      id="storyboard"
      className="relative scroll-mt-[76px] border-t border-[#3A271D] py-[48px] md:scroll-mt-[80px] md:py-[64px] lg:scroll-mt-[84px] lg:py-[72px] xl:scroll-mt-[88px] xl:py-[88px]"
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 lg:px-8">
        {/* 55/45 Media/Text Split on Desktop — Text first, then Media on Mobile */}
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.22fr_1fr] lg:gap-10">
          {/* Media (Left on Desktop, Second on Mobile) */}
          <div className="order-2 lg:order-1">
            <button
              type="button"
              onClick={() =>
                setLightboxMedia({
                  src: workspaceScreenshot,
                  alt: 'YT Automator local workspace showing Presets, Visual Storyboard, Motion Design Lab, and built-in tab guides',
                  title: 'YT Automator Local Workspace',
                  caption:
                    'Runs locally on your computer with Presets, Visual Storyboard, Motion Design Lab, and built-in tab guides.',
                })
              }
              aria-label="Inspect full-size YT Automator workspace screenshot"
              className="group block w-full overflow-hidden rounded-[20px] border border-[#3A271D] bg-[#17100C] p-3 text-left transition-colors duration-[160ms] hover:border-[#6A4A37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] md:p-4 cursor-pointer"
            >
              <div className="mb-2.5 flex items-center justify-between gap-3 px-1 text-[12px] text-[#B9A99B]">
                <span className="font-mono-tabular truncate">
                  localhost:3000 · YT Automator Workspace
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#F8EFE5] group-hover:text-[#FF963B]">
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Enlarge</span>
                </span>
              </div>
              {/* Preserves exact natural ratio (1918 x 915) */}
              <div className="overflow-hidden rounded-[12px] border border-[#3A271D] bg-[#0B0807]">
                <img
                  src={workspaceScreenshot}
                  width={1918}
                  height={915}
                  alt="YT Automator local workspace showing Presets, Visual Storyboard, Motion Design Lab, and built-in tab guides"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full"
                />
              </div>
            </button>
          </div>

          {/* Text (Right on Desktop, First on Mobile) */}
          <div className="order-1 lg:order-2">
            <p className="text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#FF780A] uppercase md:text-[12px]">
              INSIDE THE STUDIO
            </p>
            <h2 className="mt-[10px] text-[30px] leading-[34px] font-extrabold tracking-[-0.03em] text-[#F8EFE5] md:text-[36px] md:leading-[41px] lg:text-[40px] lg:leading-[45px] xl:text-[44px] xl:leading-[49px]">
              Review every scene before you render.
            </h2>
            <p className="mt-[14px] text-[15px] leading-[23px] text-[#B9A99B] md:text-[16px] md:leading-[25px] lg:leading-[26px] xl:text-[17px] xl:leading-[27px]">
              Instead of blind one-click video generators, YT Automator lays out your scenes, style
              direction, captions, and assets so you can regenerate or swap any frame before
              exporting your MP4.
            </p>

            {/* Lightweight interactive scene-review status preview */}
            <div className="mt-6 rounded-[16px] border border-[#3A271D] bg-[#17100C] p-4">
              <div className="flex items-start gap-2.5 text-[14px] leading-[21px] text-[#F8EFE5]">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#FF780A]"
                  aria-hidden="true"
                />
                <span aria-live="polite">{SCENE_VARIATIONS[sceneVariationIdx]}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSceneVariationIdx((prev) => (prev + 1) % SCENE_VARIATIONS.length)
                }
                className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-[12px] border border-[#3A271D] bg-[#21150F] px-4 text-[13px] font-semibold text-[#F8EFE5] transition-colors duration-[160ms] hover:border-[#FF780A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#17100C] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#FF780A]" aria-hidden="true" />
                <span>Preview next scene state</span>
              </button>
            </div>
          </div>
        </div>

        {/* Genuine Storyboard & Style Reaping Captures (no duplicate videos) */}
        <div className="mt-8 grid grid-cols-1 gap-[12px] md:mt-10 md:grid-cols-2 md:gap-[16px] xl:gap-[20px]">
          {stills.map((still) => (
            <button
              key={still.id}
              type="button"
              onClick={() =>
                setLightboxMedia({
                  src: still.mediaSrc,
                  alt: still.mediaAlt,
                  title: `${still.step} — ${still.title}`,
                  caption: still.caption,
                })
              }
              aria-label={`Inspect ${still.title} full-size`}
              className="group flex flex-col overflow-hidden rounded-[16px] border border-[#3A271D] bg-[#17100C] p-3 text-left transition-colors duration-[160ms] hover:border-[#6A4A37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] md:p-4 cursor-pointer"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-[#3A271D] bg-[#0B0807]">
                <img
                  src={still.mediaSrc}
                  alt={still.mediaAlt}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-[8px] border border-[#3A271D] bg-[#0B0807]/90 px-2.5 py-1 text-[11px] font-semibold text-[#F8EFE5] group-hover:border-[#FF780A]"
                >
                  <Expand className="h-3 w-3" />
                  <span>Inspect</span>
                </span>
              </div>
              <div className="px-1 pt-3 pb-1">
                <p className="font-mono-tabular text-[11px] font-bold tracking-[0.12em] text-[#FF780A] uppercase">
                  {still.step}
                </p>
                <h3 className="mt-1 text-[17px] leading-[22px] font-bold text-[#F8EFE5]">
                  {still.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-[21px] text-[#B9A99B]">
                  {still.summary}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <MediaLightbox
        open={Boolean(lightboxMedia)}
        src={lightboxMedia?.src || ''}
        alt={lightboxMedia?.alt || ''}
        title={lightboxMedia?.title || ''}
        caption={lightboxMedia?.caption}
        onClose={() => setLightboxMedia(null)}
      />
    </section>
  );
};
