import React from 'react';
import { Check, Info, Plus } from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/siteConfig';

export const RequirementsSection: React.FC = () => {
  const { headline, description, required, optional, highlightedNote } =
    SITE_CONFIG.requirements;

  return (
    <section
      id="requirements"
      className="relative scroll-mt-[76px] border-t border-[#3A271D] bg-[#0B0807] py-[48px] md:scroll-mt-[80px] md:py-[64px] lg:scroll-mt-[84px] lg:py-[72px] xl:scroll-mt-[88px] xl:py-[88px]"
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 lg:px-8">
        <div className="max-w-[680px]">
          <p className="text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#FF780A] uppercase md:text-[12px]">
            SYSTEM &amp; SETUP
          </p>
          <h2 className="mt-[10px] text-[30px] leading-[34px] font-extrabold tracking-[-0.03em] text-[#F8EFE5] md:text-[36px] md:leading-[41px] lg:text-[40px] lg:leading-[45px] xl:text-[44px] xl:leading-[49px]">
            {headline}
          </h2>
          <p className="mt-[12px] text-[15px] leading-[23px] text-[#B9A99B] md:text-[16px] md:leading-[25px] lg:leading-[26px] xl:text-[17px] xl:leading-[27px]">
            {description}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-[12px] md:grid-cols-2 md:gap-[16px] xl:gap-[20px]">
          {/* Required Column */}
          <div className="rounded-[16px] border border-[#3A271D] bg-[#17100C] p-[18px] md:p-[24px]">
            <h3 className="text-[18px] leading-[23px] font-bold text-[#F8EFE5]">
              Required
            </h3>
            <p className="mt-1 text-[14px] leading-[21px] text-[#B9A99B]">
              Needed to install and run YT Automator.
            </p>
            <ul className="mt-4 space-y-3">
              {required.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[15px] leading-[23px] text-[#F8EFE5]"
                >
                  <Check
                    className="mt-1 h-4 w-4 shrink-0 text-[#FF780A]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Optional Column */}
          <div className="rounded-[16px] border border-[#3A271D] bg-[#17100C] p-[18px] md:p-[24px]">
            <h3 className="text-[18px] leading-[23px] font-bold text-[#F8EFE5]">
              Optional, depending on the feature
            </h3>
            <p className="mt-1 text-[14px] leading-[21px] text-[#B9A99B]">
              Only needed if you use specific AI workflows or custom assets.
            </p>
            <ul className="mt-4 space-y-3">
              {optional.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[15px] leading-[23px] text-[#B9A99B]"
                >
                  <Plus
                    className="mt-1 h-4 w-4 shrink-0 text-[#FF780A]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Highlighted AI API Cost Note */}
        <div className="mt-4 flex items-start gap-3 rounded-[16px] border border-[#FF780A]/45 bg-[#21150F] p-4 md:items-center md:p-5">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-[#FF780A] md:mt-0"
            aria-hidden="true"
          />
          <p className="text-[14px] leading-[21px] font-medium text-[#F8EFE5] md:text-[15px] md:leading-[23px]">
            {highlightedNote}
          </p>
        </div>
      </div>
    </section>
  );
};
