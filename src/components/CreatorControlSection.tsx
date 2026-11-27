import React from 'react';
import { BookmarkCheck, Eye, HardDrive } from 'lucide-react';
import { SITE_CONFIG, type ControlPillar } from '@/src/config/siteConfig';

const PILLAR_ICONS: Record<
  ControlPillar['iconKey'],
  React.ComponentType<{ className?: string }>
> = {
  local: HardDrive,
  review: Eye,
  styles: BookmarkCheck,
};

export const CreatorControlSection: React.FC = () => {
  const { eyebrow, headline, description, pillars } = SITE_CONFIG.creatorControl;

  return (
    <section className="relative border-t border-[#F5D6B8]/[0.08] bg-[#090706] py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[#FB923C]">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
            {headline}
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#CBB7A4] sm:text-lg">
            {description}
          </p>
        </div>

        {/* 3 Warm-Dark Control Cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = PILLAR_ICONS[pillar.iconKey];
            return (
              <article
                key={pillar.id}
                className="flex flex-col rounded-2xl border border-[#F5D6B8]/10 bg-[#16100C] p-7 transition-colors duration-200 hover:border-[#F97316]/35"
              >
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#F97316]/25 bg-[#EA580C]/12 text-[#FB923C]"
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-6 text-xl font-bold tracking-[-0.02em] text-[#FBF4EB]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#CBB7A4] sm:text-[15px]">
                  {pillar.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
