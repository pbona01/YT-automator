import React from 'react';
import {
  FileText,
  Images,
  Palette,
  Scissors,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { SITE_CONFIG, type FeatureItem } from '@/src/config/siteConfig';

const FEATURE_ICONS: Record<
  FeatureItem['iconKey'],
  React.ComponentType<{ className?: string }>
> = {
  script: FileText,
  storyboard: Images,
  style: Palette,
  clips: Scissors,
  shorts: Smartphone,
  motion: Sparkles,
};

export const FeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      className="relative border-t border-[#F5D6B8]/[0.08] bg-[#110C09] py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#FB923C]">Creator Studios</p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
            What it can do
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#CBB7A4] sm:text-lg">
            Six focused local workflows built to speed up planning, sourcing, storyboarding,
            clipping, and motion design—while you stay in charge of every cut.
          </p>
        </div>

        {/* 6 Rounded Dark Espresso Feature Cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SITE_CONFIG.features.map((feature, index) => {
            const Icon = FEATURE_ICONS[feature.iconKey];
            const indexLabel = String(index + 1).padStart(2, '0');
            return (
              <article
                key={feature.id}
                className="group relative flex flex-col justify-between rounded-2xl border border-[#F5D6B8]/10 bg-[#17110D] p-7 transition-colors duration-200 hover:border-[#F97316]/35"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#F97316]/25 bg-[#EA580C]/12 text-[#FB923C]"
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono-tabular text-xs text-[#9C8776]">
                      {indexLabel}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-bold tracking-[-0.02em] text-[#FBF4EB]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#CBB7A4] sm:text-[15px]">
                    {feature.description}
                  </p>
                </div>

                <div className="mt-7 border-t border-[#F5D6B8]/[0.08] pt-4 text-xs font-medium text-[#B8A392]">
                  {feature.studioTag}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
