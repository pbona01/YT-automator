import React from 'react';
import { ArrowRight, Check, Laptop, Lock, Smartphone } from 'lucide-react';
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
  const { pricing } = SITE_CONFIG;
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
      className="relative scroll-mt-[76px] border-t border-[#3A271D] bg-[#0B0807] py-[48px] md:scroll-mt-[80px] md:py-[64px] lg:scroll-mt-[84px] lg:py-[72px] xl:scroll-mt-[88px] xl:py-[88px]"
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 lg:px-8">
        <div className="mx-auto max-w-[680px] text-center">
          <p className="text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#FF780A] uppercase md:text-[12px]">
            EDITIONS &amp; PRICING
          </p>
          <h2 className="mt-[10px] text-[30px] leading-[34px] font-extrabold tracking-[-0.03em] text-[#F8EFE5] md:text-[36px] md:leading-[41px] lg:text-[40px] lg:leading-[45px] xl:text-[44px] xl:leading-[49px]">
            {pricing.headline}
          </h2>
          <p className="mt-[12px] text-[15px] leading-[23px] text-[#B9A99B] md:text-[16px] md:leading-[25px] lg:leading-[26px] xl:text-[17px] xl:leading-[27px]">
            Compare PC Studio and Mobile Agent Edition side-by-side. One-time payment — no
            compulsory monthly fee.
          </p>
        </div>

        {/* Two pricing cards side-by-side at >=768px, stacked below. Gap 20px desktop / 12px phone, pad 24px desktop / 18px phone, radius 18px */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-[12px] md:mt-10 md:grid-cols-2 md:gap-[20px]">
          {/* Card 1: PC Studio — subtle orange border on PC only, no invented "most popular" badge */}
          <article className="flex flex-col rounded-[18px] border border-[#FF780A]/55 bg-[#17100C] p-[18px] md:p-[24px]">
            <div className="border-b border-[#3A271D] pb-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#FF780A] uppercase">
                <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pcPlan.badge} · Windows &amp; macOS</span>
              </p>
              <h3 className="mt-2 text-[22px] leading-[27px] font-bold tracking-[-0.02em] text-[#F8EFE5]">
                {pcPlan.fullTitle}
              </h3>
              <p className="mt-1 text-[14px] leading-[20px] text-[#B9A99B]">{pcPlan.tagline}</p>
            </div>

            <div className="mt-4 flex flex-col justify-between md:min-h-[132px]">
              <p className="text-[14px] leading-[22px] text-[#B9A99B]">{pcPlan.summary}</p>
              <p className="mt-2.5 text-[13px] leading-[19px] font-semibold text-[#F8EFE5]">
                {pcPlan.bestFor}
              </p>
            </div>

            {/* Configured Price + Live Slot Availability */}
            <div className="mt-5 border-t border-[#3A271D] pt-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono-tabular text-[16px] font-semibold text-[#B9A99B] line-through decoration-[#FF780A] decoration-2 md:text-[18px]">
                  {formatNaira(pcPlan.regularPriceNgn)}
                </span>
                <span className="font-mono-tabular text-[32px] leading-[38px] font-extrabold tracking-[-0.03em] text-[#F8EFE5] md:text-[37px] md:leading-[42px]">
                  {formatNaira(pcPlan.priceNgn)}
                </span>
              </div>
              <p className="mt-1.5 text-[13px] leading-[19px] font-semibold text-[#FF963B]">
                {pcPlan.paymentTypeLabel}
              </p>
              <p className="mt-1 text-[13px] leading-[19px] text-[#B9A99B]">
                Slashed from {formatNaira(pcPlan.regularPriceNgn)} to {formatNaira(pcPlan.priceNgn)}{' '}
                for the first {slots.pcTotal} people only.
              </p>

              <div className="mt-4 rounded-[12px] border border-[#3A271D] bg-[#21150F] p-3">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-mono-tabular font-semibold text-[#F8EFE5]">
                    {slots.pcClaimed} of {slots.pcTotal} slots taken
                  </span>
                  <span className="font-mono-tabular text-[#B9A99B]">
                    {pcRemainingSlots} remaining
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0B0807]"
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
                    <rect x="0" y="0" width={pcClaimedPercent} height="4" rx="2" fill="#FF780A" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Includes List */}
            <div className="mt-5 flex-1 border-t border-[#3A271D] pt-5">
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#B9A99B] uppercase">
                Includes
              </p>
              <ul className="mt-3 space-y-2.5">
                {pcPlan.includes.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[14px] leading-[21px] text-[#F8EFE5]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#FF780A]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Setup clarification + Bottom-aligned CTA */}
            <div className="mt-6 border-t border-[#3A271D] pt-4">
              <p className="text-[13px] leading-[19px] text-[#D8C8B9]">
                <strong className="font-semibold text-[#F8EFE5]">How it runs:</strong>{' '}
                {pcPlan.setupClarification}
              </p>
              <button
                type="button"
                onClick={() => onOpenCheckout('pc')}
                className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#FF780A] px-[20px] text-[15px] font-bold text-[#150A05] transition-colors duration-[160ms] hover:bg-[#FF963B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#17100C] cursor-pointer"
              >
                <span>{pcPlan.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Card 2: Mobile Agent Edition */}
          <article className="flex flex-col rounded-[18px] border border-[#3A271D] bg-[#17100C] p-[18px] md:p-[24px]">
            <div className="border-b border-[#3A271D] pb-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#B9A99B] uppercase">
                <Smartphone className="h-3.5 w-3.5 text-[#FF780A]" aria-hidden="true" />
                <span>{mobilePlan.badge} · Inside Antigravity</span>
              </p>
              <h3 className="mt-2 text-[22px] leading-[27px] font-bold tracking-[-0.02em] text-[#F8EFE5]">
                {mobilePlan.fullTitle}
              </h3>
              <p className="mt-1 text-[14px] leading-[20px] text-[#B9A99B]">
                {mobilePlan.tagline}
              </p>
            </div>

            <div className="mt-4 flex flex-col justify-between md:min-h-[132px]">
              <p className="text-[14px] leading-[22px] text-[#B9A99B]">{mobilePlan.summary}</p>
              <p className="mt-2.5 text-[13px] leading-[19px] font-semibold text-[#F8EFE5]">
                {mobilePlan.bestFor}
              </p>
            </div>

            {/* Configured Price + Live Slot Availability */}
            <div className="mt-5 border-t border-[#3A271D] pt-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono-tabular text-[16px] font-semibold text-[#B9A99B] line-through decoration-[#FF780A] decoration-2 md:text-[18px]">
                  {formatNaira(mobilePlan.regularPriceNgn)}
                </span>
                <span className="font-mono-tabular text-[32px] leading-[38px] font-extrabold tracking-[-0.03em] text-[#F8EFE5] md:text-[37px] md:leading-[42px]">
                  {formatNaira(mobilePlan.priceNgn)}
                </span>
              </div>
              <p className="mt-1.5 text-[13px] leading-[19px] font-semibold text-[#FF963B]">
                {mobilePlan.paymentTypeLabel}
              </p>
              <p className="mt-1 text-[13px] leading-[19px] text-[#B9A99B]">
                Slashed from {formatNaira(mobilePlan.regularPriceNgn)} to{' '}
                {formatNaira(mobilePlan.priceNgn)} for the first {slots.mobileTotal} people only.
              </p>

              <div className="mt-4 rounded-[12px] border border-[#3A271D] bg-[#21150F] p-3">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-mono-tabular font-semibold text-[#F8EFE5]">
                    {slots.mobileClaimed} of {slots.mobileTotal} slots taken
                  </span>
                  <span className="font-mono-tabular text-[#B9A99B]">
                    {mobileRemainingSlots} remaining
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#0B0807]"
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
                    <rect
                      x="0"
                      y="0"
                      width={mobileClaimedPercent}
                      height="4"
                      rx="2"
                      fill="#FF780A"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Includes List */}
            <div className="mt-5 flex-1 border-t border-[#3A271D] pt-5">
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#B9A99B] uppercase">
                Includes
              </p>
              <ul className="mt-3 space-y-2.5">
                {mobilePlan.includes.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[14px] leading-[21px] text-[#F8EFE5]"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#FF780A]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Setup clarification + Bottom-aligned CTA */}
            <div className="mt-6 border-t border-[#3A271D] pt-4">
              <p className="text-[13px] leading-[19px] text-[#D8C8B9]">
                <strong className="font-semibold text-[#F8EFE5]">How it runs:</strong>{' '}
                {mobilePlan.setupClarification}
              </p>
              <button
                type="button"
                onClick={() => onOpenCheckout('mobile')}
                className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] border border-[#FF780A]/65 bg-[#21150F] px-[20px] text-[15px] font-bold text-[#F8EFE5] transition-colors duration-[160ms] hover:bg-[#FF780A] hover:text-[#150A05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#17100C] cursor-pointer"
              >
                <span>{mobilePlan.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>

        {/* Legible Optional Renewal & Third-Party AI Cost Terms */}
        <div className="mt-5 rounded-[16px] border border-[#3A271D] bg-[#17100C] p-[18px] md:p-[24px]">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="max-w-[760px]">
              <p className="text-[15px] leading-[22px] font-bold text-[#F8EFE5]">
                {pricing.optionalRenewalHeadline}
              </p>
              <p className="mt-1.5 text-[14px] leading-[21px] text-[#D8C8B9]">
                {pricing.optionalRenewalBody} Optional third-party AI API usage (such as Gemini) is
                paid separately using your own accounts.
              </p>
            </div>
            <p className="inline-flex shrink-0 items-center gap-2 text-[13px] font-semibold text-[#F8EFE5]">
              <Lock className="h-4 w-4 text-[#FF780A]" aria-hidden="true" />
              <span>Secure checkout via Paystack</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
