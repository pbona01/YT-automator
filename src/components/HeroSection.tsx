import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Layers,
  Menu,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { SITE_CONFIG } from '@/src/config/siteConfig';
import { cn } from '@/src/lib/utils';

interface HeroSectionProps {
  onOpenCheckout: () => void;
  onSeeWhatItCreates: () => void;
}

type StudioFocusTab = 'main' | 'shorts' | 'storyboard';

const STUDIO_TABS: { id: StudioFocusTab; label: string; meta: string }[] = [
  { id: 'main', label: 'Main Studio', meta: '16:9 YouTube Timeline' },
  { id: 'shorts', label: 'Shorts Studio', meta: '9:16 Vertical Framing' },
  { id: 'storyboard', label: 'Visual Storyboard', meta: 'Scene Review & Sync' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenCheckout,
  onSeeWhatItCreates,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeStudio, setActiveStudio] = useState<StudioFocusTab>('main');

  const { hero } = SITE_CONFIG;

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#090706] pb-24 sm:pb-32"
    >
      {/* Subtle warm grid texture & soft burnt-orange studio ambient glow */}
      <div
        className="pointer-events-none absolute inset-0 bg-studio-grid opacity-80 [mask-image:radial-gradient(ellipse_78%_62%_at_50%_18%,#000_35%,transparent_100%)]"
        aria-hidden="true"
      />
      <div
        className="animate-warm-glow pointer-events-none absolute -top-36 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-[#C2410C]/20 blur-[150px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-[46%] left-[18%] h-[340px] w-[420px] rounded-full bg-[#7C2D12]/16 blur-[140px]"
        aria-hidden="true"
      />

      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="relative z-30 border-b border-[#F5D6B8]/[0.08] bg-[#090706]/85 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] w-full max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-8">
          {/* Zone 1: Brand Wordmark + Pixel Fox */}
          <a
            href="#top"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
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
                className="whitespace-nowrap shrink-0 text-sm font-medium text-[#CBB7A4] transition-colors duration-150 hover:text-[#FBF4EB]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCheckout}
              className="hidden h-10 items-center justify-center whitespace-nowrap rounded-xl bg-[#EA580C] px-4 text-sm font-semibold text-[#FFF8F1] ring-1 ring-[#FDBA74]/25 transition-colors duration-150 hover:bg-[#F97316] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] md:inline-flex cursor-pointer"
            >
              Get Access
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5D6B8]/15 bg-[#16100C] text-[#FBF4EB] md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#F5D6B8]/10 bg-[#110C09] px-5 py-5 md:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
              {SITE_CONFIG.navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-base font-medium text-[#E7D8C9] transition-colors hover:text-[#FBF4EB]"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCheckout();
                }}
                className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-5 text-sm font-semibold text-[#FFF8F1] hover:bg-[#F97316] cursor-pointer"
              >
                <span>{hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Editorial Copy */}
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pt-10 sm:px-8 sm:pt-12">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium tracking-[0.04em] text-[#FB923C] sm:text-sm">
            {hero.eyebrow}
          </p>

          <h1 className="mt-3 text-4xl font-extrabold leading-[1.06] tracking-[-0.015em] text-[#FBF4EB] sm:text-6xl lg:text-[64px]">
            {hero.headline}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#D8C7B7] sm:text-[17px]">
            {hero.subheadline}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-7 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <button
              type="button"
              onClick={onOpenCheckout}
              className="btn-warm-sheen inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-b from-[#F97316] to-[#D94E0B] px-7 text-[15px] font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/35 shadow-[0_14px_40px_rgba(234,88,12,0.28)] transition-all duration-150 hover:from-[#FB8229] hover:to-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:w-auto cursor-pointer"
            >
              <span>{hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onSeeWhatItCreates}
              className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#F5D6B8]/16 bg-[#16100C] px-6 text-[15px] font-medium text-[#FBF4EB] transition-colors duration-150 hover:border-[#F97316]/45 hover:bg-[#1E1510] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:w-auto cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
              <span>{hero.secondaryCta}</span>
            </button>
          </div>

          {/* Local Privacy & Ownership Trust Line + Launch Slots */}
          <div className="mt-4 flex flex-col items-center gap-1.5">
            <p className="inline-flex items-center justify-center gap-2 text-xs text-[#B8A392] sm:text-sm">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#FB923C]" aria-hidden="true" />
              <span>{hero.trustLine}</span>
            </p>
            <p className="font-mono-tabular text-xs text-[#FDBA74]">
              ₦30,000 for the first {SITE_CONFIG.pricing.totalLaunchSlots} people ·{' '}
              {SITE_CONFIG.pricing.claimedLaunchSlots} of {SITE_CONFIG.pricing.totalLaunchSlots}{' '}
              slots taken (
              {SITE_CONFIG.pricing.totalLaunchSlots - SITE_CONFIG.pricing.claimedLaunchSlots} left)
            </p>
          </div>
        </div>

        {/* Large Local Video-Editor / Studio Dashboard Mockup */}
        <div className="relative mt-10 sm:mt-11">
          {/* Warm underglow behind studio window */}
          <div
            className="pointer-events-none absolute -inset-x-6 -top-8 bottom-8 rounded-[32px] bg-gradient-to-b from-[#EA580C]/16 via-[#7C2D12]/10 to-transparent blur-3xl"
            aria-hidden="true"
          />

          <div className="relative overflow-hidden rounded-2xl border border-[#F5D6B8]/14 bg-[#120D0A] shadow-[0_32px_100px_rgba(0,0,0,0.85)]">
            {/* Native Localhost Studio Window Titlebar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5D6B8]/10 bg-[#18110D] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#3A2A20]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#4E382A]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C2410C]/80" />
                </div>
                <span className="font-mono-tabular text-xs text-[#B8A392]">
                  localhost:3000 · YT Automator Workspace
                </span>
              </div>

              {/* Interactive Workspace Focus Switcher */}
              <div
                role="tablist"
                aria-label="Preview studio focus"
                className="flex items-center gap-1 rounded-lg border border-[#F5D6B8]/10 bg-[#0E0A08] p-1"
              >
                {STUDIO_TABS.map((tab) => {
                  const isActive = activeStudio === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveStudio(tab.id)}
                      className={cn(
                        'whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer',
                        isActive
                          ? 'bg-[#EA580C] text-[#FFF9F4]'
                          : 'text-[#B8A392] hover:text-[#FBF4EB]'
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Studio Main Body: 12-Col Editor Grid with ALL 3 Preview Placeholders Visible */}
            <div className="grid grid-cols-1 gap-5 p-4 sm:p-6 lg:grid-cols-12">
              {/* Primary 16:9 Main Product Preview + Review Timeline */}
              <div className="flex flex-col gap-4 lg:col-span-8">
                <div
                  className={cn(
                    'relative flex aspect-[16/9] lg:aspect-[16/8.6] flex-col items-center justify-center overflow-hidden rounded-xl border bg-gradient-to-br from-[#1C140E] via-[#120C09] to-[#0B0806] p-6 pb-12 text-center transition-colors duration-200',
                    activeStudio === 'main'
                      ? 'border-[#F97316]/60 ring-1 ring-[#F97316]/25'
                      : 'border-[#F5D6B8]/12'
                  )}
                >
                  <div
                    className="pointer-events-none absolute inset-0 bg-studio-grid opacity-45"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex flex-col items-center">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#F97316]/30 bg-[#EA580C]/15 text-[#FB923C]">
                      <Film className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <p className="font-mono-tabular mt-4 text-sm font-semibold tracking-wide text-[#FBF4EB] sm:text-base">
                      {hero.placeholders.main}
                    </p>
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#B8A392]">
                      Main YouTube editor canvas — script plan, clip sourcing, captions, and
                      local MP4 preview window.
                    </p>
                  </div>

                  {/* Subtle Bottom Preview HUD Bar */}
                  <div className="absolute right-4 bottom-3.5 left-4 flex items-center justify-between border-t border-[#F5D6B8]/10 pt-2.5 text-[11px] text-[#9C8776]">
                    <span className="font-mono-tabular">00:01:14 / 00:08:42</span>
                    <span className="inline-flex items-center gap-1.5 text-[#FDBA74]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview &amp; approve visuals before final render</span>
                    </span>
                  </div>
                </div>

                {/* Authentic Multi-Track Editor Timeline */}
                <div className="rounded-xl border border-[#F5D6B8]/10 bg-[#0D0907] p-4">
                  <div className="flex items-center justify-between text-[11px] text-[#9C8776]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#D8C7B7]">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                      <span>Local Project Timeline · Review Queue</span>
                    </span>
                    <span className="font-mono-tabular">1080p · 30fps · MP4 Local Export</span>
                  </div>

                  <div className="mt-3.5 space-y-2.5" aria-hidden="true">
                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-2 text-[11px] text-[#9C8776]">Scenes</span>
                      <div className="col-span-10 grid grid-cols-10 gap-1.5">
                        <div className="col-span-3 h-5 rounded bg-[#EA580C]/40 ring-1 ring-[#FB923C]/40" />
                        <div className="col-span-4 h-5 rounded bg-[#9A3412]/50 ring-1 ring-[#F97316]/25" />
                        <div className="col-span-3 h-5 rounded bg-[#C2410C]/45 ring-1 ring-[#FB923C]/30" />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-2 text-[11px] text-[#9C8776]">Voice-over</span>
                      <div className="col-span-10 h-4 rounded bg-[#2A1D15] p-0.5">
                        <div className="h-full w-4/5 rounded-sm bg-gradient-to-r from-[#F97316]/65 via-[#D97706]/55 to-[#EA580C]/65" />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-2 text-[11px] text-[#9C8776]">Captions</span>
                      <div className="col-span-10 grid grid-cols-12 gap-1.5">
                        <div className="col-span-3 h-3 rounded-sm bg-[#F5D6B8]/20" />
                        <div className="col-span-2 h-3 rounded-sm bg-[#F5D6B8]/25" />
                        <div className="col-span-4 h-3 rounded-sm bg-[#F5D6B8]/20" />
                        <div className="col-span-3 h-3 rounded-sm bg-[#F5D6B8]/15" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Studio Column: Shorts Preview + Visual Storyboard Preview */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
                {/* Shorts Preview Slot */}
                <div
                  className={cn(
                    'flex flex-col justify-between rounded-xl border bg-gradient-to-b from-[#1B130E] to-[#0E0A08] p-5 transition-colors duration-200',
                    activeStudio === 'shorts'
                      ? 'border-[#F97316]/60 ring-1 ring-[#F97316]/25'
                      : 'border-[#F5D6B8]/12'
                  )}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#FBF4EB]">
                      <Smartphone className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                      <span>Short Studio</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#9C8776]">9:16</span>
                  </div>

                  <div className="mt-4 flex min-h-[154px] flex-col items-center justify-center rounded-lg border border-dashed border-[#F97316]/35 bg-[#0A0706]/80 px-4 py-6 text-center">
                    <p className="font-mono-tabular text-xs font-semibold tracking-wide text-[#FDBA74]">
                      {hero.placeholders.shorts}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#9C8776]">
                      Shorts, Reels &amp; TikTok framing with hooks and captions.
                    </p>
                  </div>
                </div>

                {/* Visual Storyboard Preview Slot */}
                <div
                  className={cn(
                    'flex flex-col justify-between rounded-xl border bg-gradient-to-b from-[#1B130E] to-[#0E0A08] p-5 transition-colors duration-200',
                    activeStudio === 'storyboard'
                      ? 'border-[#F97316]/60 ring-1 ring-[#F97316]/25'
                      : 'border-[#F5D6B8]/12'
                  )}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#FBF4EB]">
                      <Layers className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                      <span>Visual Storyboard</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#9C8776]">Scene Grid</span>
                  </div>

                  <div className="mt-4 flex min-h-[154px] flex-col items-center justify-center rounded-lg border border-dashed border-[#F97316]/35 bg-[#0A0706]/80 px-4 py-6 text-center">
                    <ImageIcon className="h-4 w-4 text-[#FB923C]/80" aria-hidden="true" />
                    <p className="font-mono-tabular mt-2 text-xs font-semibold tracking-wide text-[#FDBA74]">
                      {hero.placeholders.storyboard}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#9C8776]">
                      Generated scene cards ready to approve or regenerate.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
