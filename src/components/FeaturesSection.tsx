import React from 'react';
import { Check, X } from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/siteConfig';

export const FeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      className="relative border-t border-[#F5D6B8]/[0.08] bg-[#110C09] py-12 sm:py-20"
    >
      <div className="mx-auto w-full max-w-[960px] px-4 sm:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-semibold tracking-wide text-[#FB923C] uppercase sm:text-sm sm:normal-case sm:font-medium sm:tracking-normal">
            Straight to the Point
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:mt-2 sm:text-4xl">
            What it can do vs. what it can&apos;t
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#CBB7A4] sm:mt-2.5 sm:text-base">
            Everything built to help you ship videos faster — and zero hidden surprises.
          </p>
        </div>

        {/* Two small, compact side-by-side cards */}
        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:mt-8 sm:grid-cols-2 sm:gap-5">
          {/* Card 1: What it can do */}
          <article className="relative flex flex-col overflow-hidden rounded-2xl border border-[#F97316]/35 bg-[#17110D] p-4 shadow-[0_12px_36px_rgba(234,88,12,0.08)] sm:p-6">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F97316]/75 to-transparent"
              aria-hidden="true"
            />

            <div className="flex items-center justify-between gap-3 border-b border-[#F5D6B8]/10 pb-3 sm:pb-3.5">
              <h3 className="text-base font-bold tracking-[-0.01em] text-[#FBF4EB] sm:text-xl">
                What it can do
              </h3>
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#F97316]/35 bg-[#EA580C]/15 text-[#FB923C] sm:h-8 sm:w-8"
                aria-hidden="true"
              >
                <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
            </div>

            <ul className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
              {SITE_CONFIG.features.map((feature) => (
                <li key={feature.id} className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#EA580C]/20 text-[#FB923C]"
                    aria-hidden="true"
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="text-[13px] font-medium leading-snug text-[#FBF4EB] sm:text-sm">
                    {feature.title}
                  </span>
                </li>
              ))}
            </ul>
          </article>

          {/* Card 2: What it can't do */}
          <article className="relative flex flex-col overflow-hidden rounded-2xl border border-[#F5D6B8]/12 bg-[#130E0B] p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#F5D6B8]/10 pb-3 sm:pb-3.5">
              <h3 className="text-base font-bold tracking-[-0.01em] text-[#FBF4EB] sm:text-xl">
                What it can&apos;t do
              </h3>
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#F5D6B8]/14 bg-[#1E1611] text-[#B8A392] sm:h-8 sm:w-8"
                aria-hidden="true"
              >
                <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
            </div>

            <ul className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5">
              {SITE_CONFIG.limitations.map((item) => (
                <li key={item.id} className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#2A1D15] text-[#B8A392]"
                    aria-hidden="true"
                  >
                    <X className="h-3 w-3" />
                  </span>
                  <span className="text-[13px] leading-snug text-[#CBB7A4] sm:text-sm">
                    {item.title}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
};
