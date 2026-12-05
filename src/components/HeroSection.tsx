import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Expand,
  Laptop,
  Menu,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { MediaLightbox } from '@/src/components/MediaLightbox';
import {
  SITE_CONFIG,
  formatNaira,
  type CheckoutPlanId,
  type LaunchSlotCounts,
} from '@/src/config/siteConfig';

interface HeroSectionProps {
  slots: LaunchSlotCounts;
  onOpenCheckout: (plan?: CheckoutPlanId) => void;
  onSeeWhatItCreates: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  slots,
  onOpenCheckout,
  onSeeWhatItCreates,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const { hero, pricing } = SITE_CONFIG;
  const { media } = hero;
  const pcPlan = pricing.plans.pc;
  const mobilePlan = pricing.plans.mobile;
  const pcRemainingSlots = Math.max(0, slots.pcTotal - slots.pcClaimed);
  const mobileRemainingSlots = Math.max(0, slots.mobileTotal - slots.mobileClaimed);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#090706] pb-14 sm:pb-20 lg:pb-28"
    >
      {/* Subtle warm grid texture & soft burnt-orange studio ambient glow */}
      <div
        className="pointer-events-none absolute inset-0 bg-studio-grid opacity-80 [mask-image:radial-gradient(ellipse_78%_62%_at_50%_18%,#000_35%,transparent_100%)]"
        aria-hidden="true"
      />
      <div
        className="animate-warm-glow pointer-events-none absolute -top-36 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-[#C2410C]/18 blur-[150px]"
        aria-hidden="true"
      />

      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="relative z-30 border-b border-[#F5D6B8]/[0.08] bg-[#090706]/85 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-8">
          {/* Zone 1: Brand Wordmark + Pixel Fox */}
          <a
            href="#top"
            className="inline-flex min-h-11 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
            aria-label="YT Automator home"
          >
            <BrandMark />
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {SITE_CONFIG.navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-md px-1 text-sm font-medium text-[#D8C7B7] transition-colors duration-150 hover:text-[#FBF4EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary action + Mobile Drawer Toggle */}
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenCheckout('pc')}
              className="hidden min-h-11 items-center justify-center whitespace-nowrap rounded-xl bg-[#EA580C] px-4 text-sm font-semibold text-[#FFF8F1] ring-1 ring-[#FDBA74]/25 transition-colors duration-150 hover:bg-[#F97316] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] md:inline-flex cursor-pointer"
            >
              Get Access
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#F5D6B8]/18 bg-[#16100C] text-[#FBF4EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-[#F5D6B8]/10 bg-[#110C09] px-4 py-4 sm:px-5 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {SITE_CONFIG.navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-lg px-2 text-base font-medium text-[#E7D8C9] transition-colors hover:bg-[#1B130E] hover:text-[#FBF4EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-3 grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCheckout('pc');
                  }}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 py-2.5 text-sm font-semibold text-[#FFF8F1] hover:bg-[#F97316] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
                >
                  <span>{pcPlan.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCheckout('mobile');
                  }}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#F97316]/45 bg-[#1D120B] px-4 py-2.5 text-sm font-semibold text-[#FDBA74] hover:bg-[#2A1910] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
                >
                  <span>{mobilePlan.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Editorial Copy */}
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 pt-9 sm:px-8 sm:pt-12">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium tracking-[0.03em] text-[#FB923C] sm:text-sm">
            {hero.eyebrow}
          </p>

          <h1 className="mt-3 text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl lg:text-[62px]">
            {hero.headline}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#D8C7B7] sm:text-[17px]">
            {hero.subheadline}
          </p>

          {/* PC Studio Primary CTA + Mobile Edition Offer CTA */}
          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => onOpenCheckout('pc')}
              className="btn-warm-sheen inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F97316] to-[#D94E0B] px-4 py-2.5 text-sm font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/35 shadow-[0_14px_40px_rgba(234,88,12,0.28)] transition-all duration-150 hover:from-[#FB8229] hover:to-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:w-auto sm:whitespace-nowrap sm:px-6 sm:text-[15px] cursor-pointer"
            >
              <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{pcPlan.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onOpenCheckout('mobile')}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#F97316]/50 bg-[#1B120C] px-4 py-2.5 text-sm font-semibold text-[#FBF4EB] transition-colors duration-150 hover:border-[#F97316] hover:bg-[#261810] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:w-auto sm:whitespace-nowrap sm:px-6 sm:text-[15px] cursor-pointer"
            >
              <Smartphone className="h-4 w-4 shrink-0 text-[#FB923C]" aria-hidden="true" />
              <span>{mobilePlan.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#FDBA74]" aria-hidden="true" />
            </button>
          </div>

          {/* Launch Offers Summary (PC + Mobile) */}
          <div className="mx-auto mt-5 max-w-2xl rounded-xl border border-[#F5D6B8]/12 bg-[#120D0A]/90 px-4 py-3.5 text-left sm:px-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-[#FBF4EB]">
                  PC Studio · Local Windows / macOS
                </span>
                <p className="font-mono-tabular text-xs text-[#FDBA74]">
                  <span className="mr-1.5 text-[#A89584] line-through decoration-[#F97316]/80">
                    {formatNaira(pcPlan.regularPriceNgn)}
                  </span>
                  {formatNaira(pcPlan.priceNgn)} · First {slots.pcTotal} ({slots.pcClaimed}/
                  {slots.pcTotal} taken · {pcRemainingSlots} left)
                </p>
              </div>
              <div className="flex flex-col gap-0.5 border-t border-[#F5D6B8]/10 pt-2.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                <span className="text-xs font-semibold text-[#FBF4EB]">
                  Mobile Agent Edition · Inside Antigravity
                </span>
                <p className="font-mono-tabular text-xs text-[#FDBA74]">
                  <span className="mr-1.5 text-[#A89584] line-through decoration-[#F97316]/80">
                    {formatNaira(mobilePlan.regularPriceNgn)}
                  </span>
                  {formatNaira(mobilePlan.priceNgn)} · First {slots.mobileTotal} (
                  {slots.mobileClaimed}/{slots.mobileTotal} taken · {mobileRemainingSlots} left)
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#CBB7A4] sm:text-sm">
            <span className="inline-flex items-start gap-1.5 text-left sm:items-center sm:text-center">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FB923C] sm:mt-0" aria-hidden="true" />
              <span>{hero.trustLine}</span>
            </span>
            <button
              type="button"
              onClick={onSeeWhatItCreates}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 font-semibold text-[#FDBA74] transition-colors hover:text-[#FFF8F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 shrink-0 text-[#FB923C]" aria-hidden="true" />
              <span>{hero.secondaryCta}</span>
            </button>
          </div>
        </div>

        {/* Single Dominant Visual Anchor: Actual Local YT Automator Workspace (no duplicate video embeds) */}
        <div className="relative mx-auto mt-9 max-w-[1040px] sm:mt-11">
          <div
            className="pointer-events-none absolute -inset-x-6 -top-8 bottom-8 rounded-[32px] bg-gradient-to-b from-[#EA580C]/14 via-[#7C2D12]/8 to-transparent blur-3xl"
            aria-hidden="true"
          />

          <div className="relative overflow-hidden rounded-2xl border border-[#F5D6B8]/14 bg-[#120D0A] shadow-[0_28px_90px_rgba(0,0,0,0.8)]">
            {/* Localhost Studio Window Titlebar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5D6B8]/10 bg-[#18110D] px-4 py-3 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#3A2A20]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#4E382A]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C2410C]/80" />
                </div>
                <span className="font-mono-tabular truncate text-xs text-[#CBB7A4]">
                  localhost:3000 · YT Automator Workspace
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#FDBA74]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Actual local studio interface</span>
              </span>
            </div>

            <div className="p-3 sm:p-5">
              {/* Reserved 16:9 image stage prevents layout shift */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#F97316]/35 bg-[#090706]">
                <img
                  src={media.workspaceScreenshot}
                  alt="YT Automator local workspace showing Presets, Visual Storyboard, Motion Design Lab, and in-app tab guides"
                  referrerPolicy="no-referrer"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Inspect full-size YT Automator workspace screenshot"
                  className="absolute right-3 bottom-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#F5D6B8]/25 bg-[#090706]/90 px-3 text-xs font-semibold text-[#FBF4EB] backdrop-blur-sm transition-colors hover:border-[#F97316]/60 hover:text-[#FDBA74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
                >
                  <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect UI</span>
                </button>
              </div>

              {/* Compact Footer Bar inside Studio Frame */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#CBB7A4]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#E7D8C9]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                  <span>Visual Storyboard, Short Studio, Clip Studio &amp; Motion Design Lab</span>
                </span>
                <span className="font-mono-tabular text-[#B8A392]">
                  Local MP4 export · Review scenes before rendering
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MediaLightbox
        open={lightboxOpen}
        src={media.workspaceScreenshot}
        alt="YT Automator local workspace interface"
        title="YT Automator Local Workspace"
        caption="Runs locally on your computer with Presets, Visual Storyboard, Motion Design Lab, and built-in tab guides."
        onClose={() => setLightboxOpen(false)}
      />
    </section>
  );
};
