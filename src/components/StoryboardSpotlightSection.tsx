import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Film, Mic, RefreshCw, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/siteConfig';

const SCENE_VARIATIONS = [
  'Scene 02 — Wide warm studio desk with rim lighting (Approved)',
  'Scene 02 — Close-up moody storyboard frame, warm amber contrast (Regenerated v2)',
  'Scene 02 — Editorial documentary silhouette with soft tungsten glow (Regenerated v3)',
];

export const StoryboardSpotlightSection: React.FC = () => {
  const { eyebrow, headline, description, stages } = SITE_CONFIG.storyboardSpotlight;
  const [sceneVariationIdx, setSceneVariationIdx] = useState(0);

  const stageIcons = [Mic, Sparkles, Film];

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

        {/* Before / Middle / After 3-Stage Layout */}
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {stages.map((stage, idx) => {
            const Icon = stageIcons[idx] || Film;
            const isMiddle = idx === 1;

            return (
              <div
                key={stage.id}
                className="relative flex flex-col rounded-2xl border border-[#F5D6B8]/12 bg-[#17110D] p-6 sm:p-7"
              >
                {/* Stage Header (consistent desktop baseline so all 3 preview frames align) */}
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

                {/* Configurable Screenshot / Video Preview Placeholder */}
                <div className="mt-6 flex flex-1 flex-col justify-between">
                  <div className="flex aspect-[16/10] flex-col items-center justify-center rounded-xl border border-dashed border-[#F97316]/35 bg-[#0D0907] p-5 text-center">
                    <p className="font-mono-tabular text-xs font-semibold tracking-wide text-[#FDBA74] sm:text-[13px]">
                      {stage.placeholderLabel}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#9C8776]">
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
                          ? 'Supports uploaded narration or pasted scripts'
                          : 'Synced to narration timing and rendered locally'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
