import React from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { PixelFox } from '@/src/components/PixelFox';
import { SITE_CONFIG, formatNaira } from '@/src/config/siteConfig';

interface PricingSectionProps {
  onOpenCheckout: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onOpenCheckout }) => {
  const { pricing, brand } = SITE_CONFIG;
  const regularPriceFormatted = formatNaira(pricing.regularPriceNgn);
  const priceFormatted = formatNaira(pricing.initialPriceNgn);
  const remainingSlots = Math.max(0, pricing.totalLaunchSlots - pricing.claimedLaunchSlots);
  const claimedPercent = Math.min(
    100,
    Math.round((pricing.claimedLaunchSlots / pricing.totalLaunchSlots) * 100)
  );

  return (
    <section
      id="pricing"
      className="relative overflow-hidden border-t border-[#F5D6B8]/[0.08] bg-[#110C09] py-24 sm:py-32"
    >
      {/* Soft warm burnt-orange glow behind pricing card */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[580px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C2410C]/16 blur-[150px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-[#FB923C]">{brand.community}</p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
            {pricing.headline}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#CBB7A4] sm:text-lg">
            One straightforward payment for local access to YT Automator and its core creator
            studios.
          </p>
        </div>

        {/* Single Pricing Card */}
        <div className="relative mx-auto mt-12 max-w-[540px] overflow-hidden rounded-2xl border border-[#F97316]/30 bg-[#17110D] p-6 shadow-[0_32px_90px_rgba(0,0,0,0.8)] sm:mt-14 sm:p-10">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F97316]/70 to-transparent"
            aria-hidden="true"
          />

          <div className="flex items-start justify-between gap-4 border-b border-[#F5D6B8]/10 pb-7">
            <div>
              <p className="text-sm font-semibold text-[#FB923C]">{brand.name}</p>
              <p className="mt-1 text-sm text-[#B8A392]">
                Local creator software · Access through {brand.community}
              </p>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F97316]/25 bg-[#1F150E]">
              <PixelFox size={28} label="YT Automator pixel fox mascot" />
            </div>
          </div>

          {/* One-Time Price */}
          <div className="mt-7 sm:mt-8">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-mono-tabular text-xl font-semibold text-[#8E7968] line-through decoration-[#F97316]/80 decoration-2 sm:text-2xl">
                {regularPriceFormatted}
              </span>
              <span className="font-mono-tabular text-4xl font-extrabold tracking-[-0.03em] text-[#FBF4EB] sm:text-6xl">
                {priceFormatted}
              </span>
              <span className="text-sm font-medium text-[#FDBA74]">
                {pricing.paymentTypeLabel}
              </span>
            </div>
            <p className="mt-2 text-sm font-medium text-[#E7D8C9]">
              Slashed from {regularPriceFormatted} to {priceFormatted} for the first{' '}
              {pricing.totalLaunchSlots} people only.
            </p>

            {/* Clean Slot Availability Bar */}
            <div className="mt-4 rounded-xl border border-[#F5D6B8]/10 bg-[#110C09] p-3.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono-tabular font-semibold text-[#FDBA74]">
                  {pricing.claimedLaunchSlots} of {pricing.totalLaunchSlots} slots taken
                </span>
                <span className="font-mono-tabular text-[#CBB7A4]">
                  {remainingSlots} slots remaining
                </span>
              </div>
              <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#261B14]"
                role="progressbar"
                aria-valuenow={pricing.claimedLaunchSlots}
                aria-valuemin={0}
                aria-valuemax={pricing.totalLaunchSlots}
                aria-label={`${pricing.claimedLaunchSlots} of ${pricing.totalLaunchSlots} launch slots taken`}
              >
                <svg
                  viewBox="0 0 100 4"
                  preserveAspectRatio="none"
                  className="block h-full w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="launchSlotFill" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#EA580C" />
                      <stop offset="100%" stopColor="#FB923C" />
                    </linearGradient>
                  </defs>
                  <rect
                    x="0"
                    y="0"
                    width={claimedPercent}
                    height="4"
                    rx="2"
                    fill="url(#launchSlotFill)"
                  />
                </svg>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#9C8776]">
              Optional third-party AI API usage (such as Gemini) is paid separately using your own
              accounts.
            </p>
          </div>

          {/* Official Included Deliverables */}
          <ul className="mt-8 space-y-3.5 border-t border-[#F5D6B8]/10 pt-7">
            {pricing.includes.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm text-[#FBF4EB] sm:text-[15px]"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#FB923C]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Optional Renewal Clarification */}
          <div className="mt-7 rounded-xl border border-[#F97316]/25 bg-[#120C09] p-4 sm:p-5">
            <p className="text-sm font-semibold text-[#FDBA74]">
              {pricing.optionalRenewalHeadline}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#CBB7A4] sm:text-[13px]">
              {pricing.optionalRenewalBody}
            </p>
            <p className="mt-2.5 text-xs font-semibold tracking-wide text-[#FBF4EB] uppercase">
              {pricing.noCompulsoryMonthlyNote}
            </p>
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={onOpenCheckout}
            className="btn-warm-sheen mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F97316] to-[#D94E0B] px-5 py-3 text-center text-sm font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/35 shadow-[0_14px_38px_rgba(234,88,12,0.28)] transition-all duration-150 hover:from-[#FB8229] hover:to-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:px-6 sm:text-[15px] cursor-pointer"
          >
            <span>{pricing.ctaLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-[#9C8776]">
            <Lock className="h-3.5 w-3.5 text-[#B8A392]" aria-hidden="true" />
            <span>Secure one-time checkout via Paystack · No compulsory monthly payment</span>
          </p>
        </div>
      </div>
    </section>
  );
};
