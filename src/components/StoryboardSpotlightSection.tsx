import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Expand,
  Film,
  Palette,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { FastVideoPlayer } from '@/src/components/FastVideoPlayer';
import { MediaLightbox } from '@/src/components/MediaLightbox';
import { SITE_CONFIG } from '@/src/config/siteConfig';

const SCENE_VARIATIONS = [
  'Scene 04 — Mason & Vance corridor frame with callout arrows (Approved)',
  'Scene 07 — Evidence board with red string & dossier stamp (Regenerated v2)',
  'Scene 08 — Ore-to-iron animated infographic sequence (Approved)',
];

export const StoryboardSpotlightSection: React.FC = () => {
  const { eyebrow, headline, description, stages, featuredShowcase } =
    SITE_CONFIG.storyboardSpotlight;
  const [sceneVariationIdx, setSceneVariationIdx] = useState(0);
  const [lightboxMedia, setLightboxMedia] = useState<{
    src: string;
    alt: string;
    title: string;
    caption: string;
  } | null>(null);

  const stageIcons = [Palette, Sparkles, Film];

  return (
    <section
      id="storyboard"
      className="relative overflow-hidden border-t border-[#F5D6B8]/[0.08] bg-[#110C09] py-24 sm:py-32"
    >
      {/* Subtle warm ambient spotlight */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C2410C]/14 blur-[150px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[#FB923C]">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
            {headline}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#D8C7B7] sm:text-lg">
            {description}
          </p>
        </div>

        {/* Before / Middle / After 3-Stage Real Proof Layout */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {stages.map((stage, idx) => {
            const Icon = stageIcons[idx] || Film;
            const isMiddle = idx === 1;
            const isLast = idx === stages.length - 1;

            return (
              <div
                key={stage.id}
                className={`relative flex flex-col rounded-2xl border border-[#F5D6B8]/12 bg-[#17110D] p-5 sm:p-7 ${
                  isLast ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                {/* Stage Header (consistent desktop baseline so all 3 frames align) */}
                <div className="lg:min-h-[158px]">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FB923C]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span className="font-mono-tabular">{stage.step}</span>
                    </span>
                    {idx < stages.length - 1 && (
                      <ArrowRight
                        className="hidden h-4 w-4 text-[#9C8776] lg:block"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <h3 className="mt-4 text-xl font-bold tracking-[-0.012em] text-[#FBF4EB]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBB7A4]">
                    {stage.summary}
                  </p>
                </div>

                {/* Real Screenshot or Playable MP4 Output */}
                <div className="mt-6 flex flex-1 flex-col justify-between">
                  <div>
                    {stage.mediaType === 'video' ? (
                      <div className="overflow-hidden rounded-xl border border-[#F97316]/35 bg-black aspect-[16/10]">
                        <FastVideoPlayer
                          src={stage.mediaSrc}
                          poster={stage.posterSrc}
                          title={stage.mediaAlt}
                          durationLabel="0:26"
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxMedia({
                            src: stage.mediaSrc,
                            alt: stage.mediaAlt,
                            title: `${stage.step} — ${stage.title}`,
                            caption: stage.summary,
                          })
                        }
                        aria-label={`Inspect ${stage.title} full-size`}
                        className="group relative block w-full overflow-hidden rounded-xl border border-[#F5D6B8]/15 bg-[#0D0907] aspect-[16/10] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                      >
                        <img
                          src={stage.mediaSrc}
                          alt={stage.mediaAlt}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md border border-[#F5D6B8]/20 bg-[#090706]/85 px-2 py-1 text-[11px] font-medium text-[#FBF4EB] backdrop-blur-sm transition-colors group-hover:border-[#F97316]/60 group-hover:text-[#FDBA74]">
                          <Expand className="h-3 w-3" aria-hidden="true" />
                          <span>Zoom</span>
                        </span>
                      </button>
                    )}

                    <p className="mt-2.5 text-xs leading-relaxed text-[#9C8776]">
                      {stage.caption}
                    </p>
                  </div>

                  {/* Interactive Review-Before-Render Demo on Middle Stage */}
                  {isMiddle ? (
                    <div className="mt-5 flex flex-col gap-3 border-t border-[#F5D6B8]/10 pt-4">
                      <p className="text-xs leading-relaxed text-[#D8C7B7]">
                        {SCENE_VARIATIONS[sceneVariationIdx]}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setSceneVariationIdx((prev) => (prev + 1) % SCENE_VARIATIONS.length)
                        }
                        className="inline-flex h-9 w-fit items-center gap-2 rounded-lg border border-[#F97316]/35 bg-[#EA580C]/12 px-3 text-xs font-medium text-[#FDBA74] transition-colors hover:bg-[#EA580C]/20 cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Regenerate scene preview</span>
                      </button>
                    </div>
                  ) : (
                    <div className="mt-5 flex items-start gap-2 border-t border-[#F5D6B8]/10 pt-4 text-xs leading-relaxed text-[#9C8776]">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FB923C]"
                        aria-hidden="true"
                      />
                      <span>
                        {idx === 0
                          ? 'Builds an original reusable style without copying footage'
                          : 'Synced to narration timing and rendered locally'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Full-Width Flagship Video Showcase (True Crime Flight 305) */}
        <div
          id="showcase"
          className="mt-10 overflow-hidden rounded-2xl border border-[#F97316]/30 bg-gradient-to-br from-[#19110C] via-[#130D09] to-[#0D0907] p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#FB923C]">{featuredShowcase.eyebrow}</p>
              <h3 className="mt-2.5 text-2xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-3xl">
                {featuredShowcase.title}
              </h3>
              <p className="mt-3.5 text-sm leading-relaxed text-[#D8C7B7] sm:text-[15px]">
                {featuredShowcase.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[#B8A392]">
                <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[#FDBA74]">
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{featuredShowcase.durationLabel}</span>
                </span>
                <span className="text-[#4E382A]" aria-hidden="true">
                  ·
                </span>
                <span>Press play with sound on</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-[#F5D6B8]/15 bg-black shadow-[0_24px_70px_rgba(0,0,0,0.7)] aspect-video">
                <FastVideoPlayer
                  src={featuredShowcase.videoSrc}
                  poster={featuredShowcase.posterSrc}
                  title={featuredShowcase.title}
                  durationLabel="01:09"
                />
              </div>
            </div>
          </div>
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
