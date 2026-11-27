import React from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { PixelFox } from '@/src/components/PixelFox';
import { SITE_CONFIG, formatNaira } from '@/src/config/siteConfig';

interface PricingSectionProps {
  onOpenCheckout: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onOpenCheckout }) => {
  const { pricing, brand } = SITE_CONFIG;
  const priceFormatted = formatNaira(pricing.initialPriceNgn);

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
        <div className="relative mx-auto mt-14 max-w-[540px] overflow-hidden rounded-2xl border border-[#F97316]/30 bg-[#17110D] p-8 shadow-[0_32px_90px_rgba(0,0,0,0.8)] sm:p-11">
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
          <div className="mt-8">
            <div className="flex items-baseline gap-3">
              <span className="font-mono-tabular text-5xl font-extrabold tracking-[-0.03em] text-[#FBF4EB] sm:text-6xl">
                {priceFormatted}
              </span>
              <span className="text-sm font-medium text-[#FDBA74]">
                {pricing.paymentTypeLabel}
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#9C8776]">
              Optional third-party AI API usage (such as Gemini) is paid separately using your own
              accounts.
            </p>
          </div>

          {/* Included 5 Core Items */}
          <ul className="mt-8 space-y-4 border-t border-[#F5D6B8]/10 pt-8">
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

          {/* Primary CTA */}
          <button
            type="button"
            onClick={onOpenCheckout}
            className="btn-warm-sheen mt-10 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F97316] to-[#D94E0B] px-6 text-[15px] font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/35 shadow-[0_14px_38px_rgba(234,88,12,0.28)] transition-all duration-150 hover:from-[#FB8229] hover:to-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
          >
            <span>{pricing.ctaLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-[#9C8776]">
            <Lock className="h-3.5 w-3.5 text-[#B8A392]" aria-hidden="true" />
            <span>Secure one-time checkout via Paystack · Single-account GitHub access</span>
          </p>
        </div>
      </div>
    </section>
  );
};
