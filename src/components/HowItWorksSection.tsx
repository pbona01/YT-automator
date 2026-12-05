import React from 'react';
import { FileText, Film, Layers } from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/siteConfig';

const STEP_ICONS = [FileText, Layers, Film] as const;

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-[76px] border-t border-[#3A271D] py-[48px] md:scroll-mt-[80px] md:py-[64px] lg:scroll-mt-[84px] lg:py-[72px] xl:scroll-mt-[88px] xl:py-[88px]"
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 lg:px-8">
        <div className="max-w-[680px]">
          <p className="text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#FF780A] uppercase md:text-[12px]">
            WORKFLOW
          </p>
          <h2 className="mt-[10px] text-[30px] leading-[34px] font-extrabold tracking-[-0.03em] text-[#F8EFE5] md:text-[36px] md:leading-[41px] lg:text-[40px] lg:leading-[45px] xl:text-[44px] xl:leading-[49px]">
            How it works
          </h2>
          <p className="mt-[12px] text-[15px] leading-[23px] text-[#B9A99B] md:text-[16px] md:leading-[25px] lg:leading-[26px] xl:text-[17px] xl:leading-[27px]">
            Three clear steps so you approve every scene before exporting your finished MP4.
          </p>
        </div>

        {/* 3 Numbered Cards: 3-up desktop, 1-up phone, 20px desktop / 16px mobile pad, 15px/23px body */}
        <ol className="mt-8 grid grid-cols-1 gap-[12px] md:grid-cols-3 md:gap-[16px] xl:gap-[20px]">
          {SITE_CONFIG.howItWorks.map((step, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length];
            return (
              <li
                key={step.number}
                className="flex flex-col rounded-[16px] border border-[#3A271D] bg-[#17100C] p-[16px] md:p-[20px]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-tabular text-[12px] font-bold tracking-[0.12em] text-[#FF780A]">
                    {step.number}
                  </span>
                  <span
                    className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#3A271D] bg-[#21150F] text-[#FF780A]"
                    aria-hidden="true"
                  >
                    <Icon className="h-[20px] w-[20px]" />
                  </span>
                </div>

                <h3 className="mt-4 text-[18px] leading-[24px] font-bold tracking-[-0.02em] text-[#F8EFE5]">
                  {step.title}
                </h3>

                <p className="mt-2 text-[15px] leading-[23px] text-[#B9A99B]">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
