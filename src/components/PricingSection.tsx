import React from 'react';
import { ArrowRight, Check, Laptop, Lock, Smartphone } from 'lucide-react';
import { PixelFox } from '@/src/components/PixelFox';
import {
  SITE_CONFIG,
  formatNaira,
  type CheckoutPlanId,
  type LaunchSlotCounts,
} from '@/src/config/siteConfig';

interface PricingSectionProps {
  slots: LaunchSlotCounts;
  onOpenCheckout: (plan?: CheckoutPlanId) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ slots, onOpenCheckout }) => {
  const { pricing, brand } = SITE_CONFIG;
  const pcPlan = pricing.plans.pc;
  const mobilePlan = pricing.plans.mobile;

  const pcRemainingSlots = Math.max(0, slots.pcTotal - slots.pcClaimed);
  const pcClaimedPercent = Math.min(100, Math.round((slots.pcClaimed / slots.pcTotal) * 100));

  const mobileRemainingSlots = Math.max(0, slots.mobileTotal - slots.mobileClaimed);
  const mobileClaimedPercent = Math.min(
    100,
    Math.round((slots.mobileClaimed / slots.mobileTotal) * 100)
  );

  return (
    <section
      id="pricing"
      className="relative overflow-hidden border-t border-[#F5D6B8]/[0.08] bg-[#110C09] py-20 sm:py-28"
    >
      {/* Soft warm burnt-orange glow behind pricing cards */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C2410C]/14 blur-[150px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1120px] px-4 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-[#FB923C]">
            {brand.community} · PC vs. Mobile
          </p>
          <h2 className="mt-3 text-balance text-3xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
            {pricing.headline}
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-[#D8C7B7] sm:text-lg">
            Compare Full PC Studio and Mobile Agent Edition side-by-side. One-time payment — no
            compulsory monthly fee.
          </p>
        </div>

        {/* 2-Card PC Studio vs Mobile Agent Edition Comparison Grid */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:mt-12 lg:grid-cols-2">
          {/* Card 1: YT Automator Studio — Full PC Edition (₦55,000 -> ₦30,000) */}
          <article className="relative flex flex-col overflow-hidden rounded-2xl border border-[#F97316]/35 bg-[#17110D] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.75)] sm:p-8">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F97316]/75 to-transparent"
              aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-4 border-b border-[#F5D6B8]/10 pb-5">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FB923C]">
                  <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pcPlan.badge} · Windows 10/11 &amp; macOS</span>
                </p>
                <h3 className="mt-1.5 text-xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-2xl">
                  {pcPlan.fullTitle}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#FDBA74]">{pcPlan.tagline}</p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F97316]/25 bg-[#1F150E]">
                <PixelFox size={28} label="YT Automator pixel fox mascot" />
              </div>
            </div>

            <div className="mt-4 flex flex-col justify-between lg:min-h-[144px]">
              <p className="text-sm leading-relaxed text-[#CBB7A4]">{pcPlan.summary}</p>
              <p className="mt-2.5 text-xs font-semibold text-[#FBF4EB] sm:text-sm">
                {pcPlan.bestFor}
              </p>
            </div>

            {/* PC One-Time Slashed Price */}
            <div className="mt-5 border-t border-[#F5D6B8]/10 pt-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono-tabular text-lg font-semibold text-[#A89584] line-through decoration-[#F97316]/80 decoration-2 sm:text-xl">
                  {formatNaira(pcPlan.regularPriceNgn)}
                </span>
                <span className="font-mono-tabular text-3xl font-extrabold tracking-[-0.03em] text-[#FBF4EB] sm:text-5xl">
                  {formatNaira(pcPlan.priceNgn)}
                </span>
                <span className="text-xs font-medium text-[#FDBA74] sm:text-sm">
                  {pcPlan.paymentTypeLabel}
                </span>
              </div>
              <p className="mt-2 text-xs font-medium text-[#E7D8C9] sm:text-sm">
                Slashed from {formatNaira(pcPlan.regularPriceNgn)} to {formatNaira(pcPlan.priceNgn)}{' '}
                for the first {slots.pcTotal} people only.
              </p>

              {/* PC Launch Slot Availability Bar */}
              <div className="mt-4 rounded-xl border border-[#F5D6B8]/10 bg-[#110C09] p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular font-semibold text-[#FDBA74]">
                    {slots.pcClaimed} of {slots.pcTotal} slots taken
                  </span>
                  <span className="font-mono-tabular text-[#CBB7A4]">
                    {pcRemainingSlots} slots remaining
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#261B14]"
                  role="progressbar"
                  aria-valuenow={slots.pcClaimed}
                  aria-valuemin={0}
                  aria-valuemax={slots.pcTotal}
                  aria-label={`${slots.pcClaimed} of ${slots.pcTotal} PC launch slots taken`}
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
                      width={pcClaimedPercent}
                      height="4"
                      rx="2"
                      fill="url(#launchSlotFill)"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* PC Includes List */}
            <div className="mt-5 flex-1 border-t border-[#F5D6B8]/10 pt-5">
              <p className="text-xs font-semibold text-[#B8A392]">Includes</p>
              <ul className="mt-3 space-y-2.5">
                {pcPlan.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#FBF4EB]">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#FB923C]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-[#F5D6B8]/10 pt-4">
              <p className="text-xs leading-relaxed text-[#D8C7B7]">
                <strong className="font-semibold text-[#FBF4EB]">How it runs:</strong>{' '}
                {pcPlan.setupClarification}
              </p>
              <button
                type="button"
                onClick={() => onOpenCheckout('pc')}
                className="btn-warm-sheen mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F97316] to-[#D94E0B] px-4 py-3 text-center text-sm font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/35 shadow-[0_14px_38px_rgba(234,88,12,0.28)] transition-all duration-150 hover:from-[#FB8229] hover:to-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:px-5 sm:text-[15px] cursor-pointer"
              >
                <span>{pcPlan.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Card 2: YT Automator Mobile — Agent Edition (₦25,000 -> ₦15,000 for 20 people only) */}
          <article className="relative flex flex-col overflow-hidden rounded-2xl border border-[#F5D6B8]/16 bg-[#140F0C] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] sm:p-8">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FDBA74]/40 to-transparent"
              aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-4 border-b border-[#F5D6B8]/10 pb-5">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDBA74]">
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{mobilePlan.badge} · Inside Antigravity</span>
                </p>
                <h3 className="mt-1.5 text-xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-2xl">
                  {mobilePlan.fullTitle}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#FDBA74]">{mobilePlan.tagline}</p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F5D6B8]/15 bg-[#1D1510] text-[#FDBA74]">
                <Smartphone className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <div className="mt-4 flex flex-col justify-between lg:min-h-[144px]">
              <p className="text-sm leading-relaxed text-[#CBB7A4]">{mobilePlan.summary}</p>
              <p className="mt-2.5 text-xs font-semibold text-[#FBF4EB] sm:text-sm">
                {mobilePlan.bestFor}
              </p>
            </div>

            {/* Mobile One-Time Slashed Price */}
            <div className="mt-5 border-t border-[#F5D6B8]/10 pt-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono-tabular text-lg font-semibold text-[#A89584] line-through decoration-[#F97316]/80 decoration-2 sm:text-xl">
                  {formatNaira(mobilePlan.regularPriceNgn)}
                </span>
                <span className="font-mono-tabular text-3xl font-extrabold tracking-[-0.03em] text-[#FBF4EB] sm:text-5xl">
                  {formatNaira(mobilePlan.priceNgn)}
                </span>
                <span className="text-xs font-medium text-[#FDBA74] sm:text-sm">
                  {mobilePlan.paymentTypeLabel}
                </span>
              </div>
              <p className="mt-2 text-xs font-medium text-[#E7D8C9] sm:text-sm">
                Slashed from {formatNaira(mobilePlan.regularPriceNgn)} to{' '}
                {formatNaira(mobilePlan.priceNgn)} for the first {slots.mobileTotal} people only.
              </p>

              {/* Mobile Launch Slot Availability Bar */}
              <div className="mt-4 rounded-xl border border-[#F5D6B8]/10 bg-[#110C09] p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular font-semibold text-[#FDBA74]">
                    {slots.mobileClaimed} of {slots.mobileTotal} slots taken
                  </span>
                  <span className="font-mono-tabular text-[#CBB7A4]">
                    {mobileRemainingSlots} slots remaining
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#261B14]"
                  role="progressbar"
                  aria-valuenow={slots.mobileClaimed}
                  aria-valuemin={0}
                  aria-valuemax={slots.mobileTotal}
                  aria-label={`${slots.mobileClaimed} of ${slots.mobileTotal} Mobile launch slots taken`}
                >
                  <svg
                    viewBox="0 0 100 4"
                    preserveAspectRatio="none"
                    className="block h-full w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="mobileLaunchSlotFill" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#EA580C" />
                        <stop offset="100%" stopColor="#FDBA74" />
                      </linearGradient>
                    </defs>
                    <rect
                      x="0"
                      y="0"
                      width={mobileClaimedPercent}
                      height="4"
                      rx="2"
                      fill="url(#mobileLaunchSlotFill)"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Mobile Includes List */}
            <div className="mt-5 flex-1 border-t border-[#F5D6B8]/10 pt-5">
              <p className="text-xs font-semibold text-[#B8A392]">Includes</p>
              <ul className="mt-3 space-y-2.5">
                {mobilePlan.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#FBF4EB]">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#FB923C]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-[#F5D6B8]/10 pt-4">
              <p className="text-xs leading-relaxed text-[#D8C7B7]">
                <strong className="font-semibold text-[#FBF4EB]">How it runs:</strong>{' '}
                {mobilePlan.setupClarification}
              </p>
              <button
                type="button"
                onClick={() => onOpenCheckout('mobile')}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#F97316]/50 bg-[#22150D] px-4 py-3 text-center text-sm font-semibold text-[#FFF4EA] transition-all duration-150 hover:border-[#F97316] hover:bg-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:px-5 sm:text-[15px] cursor-pointer"
              >
                <span>{mobilePlan.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        {/* One Ecosystem. Two Ways to Create. Quick Decision Strip */}
        <div className="mx-auto mt-6 rounded-2xl border border-[#F5D6B8]/12 bg-[#140E0A] p-6 sm:p-7">
          <h3 className="text-base font-bold text-[#FBF4EB] sm:text-lg">
            One ecosystem. Two ways to create.
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-4 border-t border-[#F5D6B8]/10 pt-4 sm:grid-cols-2 sm:gap-6">
            <div>
              <p className="text-xs font-semibold text-[#FB923C]">PC Studio</p>
              <p className="mt-1 text-sm leading-relaxed text-[#D8C7B7]">
                {pcPlan.ecosystemSummary}
              </p>
            </div>
            <div className="border-t border-[#F5D6B8]/10 pt-3.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
              <p className="text-xs font-semibold text-[#FDBA74]">Mobile Agent Edition</p>
              <p className="mt-1 text-sm leading-relaxed text-[#D8C7B7]">
                {mobilePlan.ecosystemSummary}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-4 border-t border-[#F5D6B8]/10 pt-5 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#FDBA74]">
                {pricing.optionalRenewalHeadline}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#CBB7A4] sm:text-[13px]">
                {pricing.optionalRenewalBody} Optional third-party AI API usage (such as Gemini) is
                paid separately using your own accounts.
              </p>
            </div>
            <p className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#D8C7B7]">
              <Lock className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
              <span>Secure checkout via Paystack</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
