import React from 'react';
import { Check, X } from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/siteConfig';

export const FeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      className="relative scroll-mt-[76px] border-t border-[#3A271D] py-[48px] md:scroll-mt-[80px] md:py-[64px] lg:scroll-mt-[84px] lg:py-[72px] xl:scroll-mt-[88px] xl:py-[88px]"
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 lg:px-8">
        <div className="max-w-[680px]">
          <p className="text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#FF780A] uppercase md:text-[12px]">
            CAPABILITY LIMITS
          </p>
          <h2 className="mt-[10px] text-[30px] leading-[34px] font-extrabold tracking-[-0.03em] text-[#F8EFE5] md:text-[36px] md:leading-[41px] lg:text-[40px] lg:leading-[45px] xl:text-[44px] xl:leading-[49px]">
            What it can and can&apos;t do
          </h2>
          <p className="mt-[12px] text-[15px] leading-[23px] text-[#B9A99B] md:text-[16px] md:leading-[25px] lg:leading-[26px] xl:text-[17px] xl:leading-[27px]">
            Clear expectations upfront so you know exactly what YT Automator handles before you buy.
          </p>
        </div>

        {/* 2 columns on desktop, stacked on phones */}
        <div className="mt-8 grid grid-cols-1 gap-[12px] md:grid-cols-2 md:gap-[16px] xl:gap-[20px]">
          {/* Can Do */}
          <div className="rounded-[16px] border border-[#3A271D] bg-[#17100C] p-[18px] md:p-[24px]">
            <div className="flex items-center gap-2.5 border-b border-[#3A271D] pb-4">
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#FF780A] text-[#150A05]"
                aria-hidden="true"
              >
                <Check className="h-4 w-4 stroke-[2.75]" />
              </span>
              <h3 className="text-[18px] leading-[23px] font-bold text-[#F8EFE5]">
                What it can do
              </h3>
            </div>
            <ul className="mt-4 space-y-3">
              {SITE_CONFIG.features.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-2.5 text-[15px] leading-[23px] text-[#F8EFE5]"
                >
                  <Check
                    className="mt-1 h-4 w-4 shrink-0 text-[#FF780A]"
                    aria-hidden="true"
                  />
                  <span>{item.title}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cannot Do */}
          <div className="rounded-[16px] border border-[#3A271D] bg-[#17100C] p-[18px] md:p-[24px]">
            <div className="flex items-center gap-2.5 border-b border-[#3A271D] pb-4">
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#3A271D] bg-[#21150F] text-[#B9A99B]"
                aria-hidden="true"
              >
                <X className="h-4 w-4" />
              </span>
              <h3 className="text-[18px] leading-[23px] font-bold text-[#F8EFE5]">
                What it can&apos;t do
              </h3>
            </div>
            <ul className="mt-4 space-y-3">
              {SITE_CONFIG.limitations.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-2.5 text-[15px] leading-[23px] text-[#B9A99B]"
                >
                  <X
                    className="mt-1 h-4 w-4 shrink-0 text-[#B9A99B]"
                    aria-hidden="true"
                  />
                  <span>{item.title}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
