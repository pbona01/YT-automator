import React from 'react';
import { Play } from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/siteConfig';

interface HeroSectionProps {
  onSeeWhatItCreates: () => void;
  onCompareEditions: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSeeWhatItCreates,
  onCompareEditions,
}) => {
  const { hero } = SITE_CONFIG;

  return (
    <section
      id="top"
      className="relative scroll-mt-[76px] pt-[40px] pb-[36px] md:scroll-mt-[80px] md:pt-[56px] md:pb-[44px] lg:scroll-mt-[84px] xl:scroll-mt-[88px] xl:pt-[72px] xl:pb-[56px]"
    >
      {/* Single restrained static warm glow behind hero */}
      <div
        className="pointer-events-none absolute top-[-120px] left-1/2 h-[360px] w-[620px] max-w-[100vw] -translate-x-1/2 rounded-full bg-[#FF780A]/[0.09] blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 text-center md:px-6 lg:px-8">
        <p className="text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#FF780A] uppercase md:text-[12px]">
          {hero.eyebrow}
        </p>

        <h1 className="mx-auto mt-[14px] max-w-[860px] text-[32px] leading-[36px] font-extrabold tracking-[-0.04em] text-[#F8EFE5] min-[390px]:text-[36px] min-[390px]:leading-[40px] md:text-[44px] md:leading-[49px] lg:text-[52px] lg:leading-[57px] xl:text-[64px] xl:leading-[68px]">
          {hero.headline}
        </h1>

        <p className="mx-auto mt-[16px] max-w-[590px] text-[15px] leading-[23px] text-[#B9A99B] md:text-[16px] md:leading-[25px] lg:leading-[26px] xl:text-[17px] xl:leading-[27px]">
          {hero.subheadline}
        </p>

        {/* Primary + Secondary CTA Row */}
        <div className="mx-auto mt-[22px] flex w-full max-w-[360px] flex-col items-stretch justify-center gap-[10px] sm:max-w-none sm:flex-row sm:items-center sm:gap-[12px] md:mt-[28px]">
          <button
            type="button"
            onClick={onSeeWhatItCreates}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#FF780A] px-[20px] text-[15px] font-bold text-[#150A05] transition-colors duration-[160ms] hover:bg-[#FF963B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] sm:w-auto cursor-pointer"
          >
            <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
            <span>{hero.primaryCta}</span>
          </button>

          <button
            type="button"
            onClick={onCompareEditions}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] border border-[#3A271D] bg-[#17100C] px-[20px] text-[15px] font-semibold text-[#F8EFE5] transition-colors duration-[160ms] hover:border-[#6A4A37] hover:bg-[#21150F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] sm:w-auto cursor-pointer"
          >
            <span>{hero.secondaryCta}</span>
          </button>
        </div>

        <p className="mx-auto mt-4 max-w-[590px] text-[13px] leading-[19px] text-[#B9A99B]">
          {hero.trustLine}
        </p>
      </div>
    </section>
  );
};
