import React from 'react';
import { SITE_CONFIG } from '@/src/config/siteConfig';

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="relative border-t border-[#F5D6B8]/[0.08] bg-[#090706] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#FB923C]">Workflow</p>
          <h2 className="mt-3 text-balance text-3xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
            How it works
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#CBB7A4] sm:text-lg">
            A clear three-step workflow designed so you review every visual decision before
            exporting your finished video.
          </p>
        </div>

        {/* 3-Step Scannable Editorial Timeline */}
        <ol className="relative mt-12 grid grid-cols-1 gap-x-8 gap-y-10 md:mt-14 md:grid-cols-3">
          {SITE_CONFIG.howItWorks.map((step) => (
            <li
              key={step.number}
              className="relative flex flex-col border-t border-[#F97316]/35 pt-6"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#FB923C]">
                <span className="font-mono-tabular font-semibold">{step.label}</span>
                <span aria-hidden="true" className="text-[#B8A392]">
                  ·
                </span>
                <span className="font-mono-tabular text-[#B8A392]">{step.number}</span>
              </div>
              <h3 className="mt-3.5 text-xl font-bold leading-snug tracking-[-0.015em] text-[#FBF4EB]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D8C7B7] sm:text-[15px]">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
