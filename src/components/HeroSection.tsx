import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Expand,
  Film,
  Laptop,
  Layers,
  Menu,
  Palette,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  X,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { FastVideoPlayer } from '@/src/components/FastVideoPlayer';
import { MediaLightbox } from '@/src/components/MediaLightbox';
import {
  SITE_CONFIG,
  formatNaira,
  type CheckoutPlanId,
  type LaunchSlotCounts,
} from '@/src/config/siteConfig';
import { cn } from '@/src/lib/utils';

interface HeroSectionProps {
  slots: LaunchSlotCounts;
  onOpenCheckout: (plan?: CheckoutPlanId) => void;
  onSeeWhatItCreates: () => void;
}

type StudioFocusTab = 'main' | 'showcase' | 'style';

const STUDIO_TABS: { id: StudioFocusTab; label: string; meta: string }[] = [
  { id: 'main', label: 'Workspace UI', meta: 'Actual Local App' },
  { id: 'showcase', label: 'True Crime Video', meta: '01:09 Real Export' },
  { id: 'style', label: 'Style Reaping', meta: 'Reference vs. Original' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  slots,
  onOpenCheckout,
  onSeeWhatItCreates,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeStudio, setActiveStudio] = useState<StudioFocusTab>('main');
  const [lightboxMedia, setLightboxMedia] = useState<{
    src: string;
    alt: string;
    title: string;
    caption: string;
  } | null>(null);

  const { hero, pricing } = SITE_CONFIG;
  const { media } = hero;
  const pcPlan = pricing.plans.pc;
  const mobilePlan = pricing.plans.mobile;
  const pcRemainingSlots = Math.max(0, slots.pcTotal - slots.pcClaimed);
  const mobileRemainingSlots = Math.max(0, slots.mobileTotal - slots.mobileClaimed);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#090706] pb-16 sm:pb-24 lg:pb-32"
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
              onClick={() => onOpenCheckout('pc')}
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
              <div className="mt-2 grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCheckout('pc');
                  }}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-5 text-sm font-semibold text-[#FFF8F1] hover:bg-[#F97316] cursor-pointer"
                >
                  <span>{hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCheckout('mobile');
                  }}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#F97316]/45 bg-[#1D120B] px-5 text-sm font-semibold text-[#FDBA74] hover:bg-[#2A1910] cursor-pointer"
                >
                  <span>{hero.mobileCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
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

          <h1 className="mt-3 text-balance text-4xl font-extrabold leading-[1.06] tracking-[-0.015em] text-[#FBF4EB] sm:text-6xl lg:text-[64px]">
            {hero.headline}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#D8C7B7] sm:text-[17px]">
            {hero.subheadline}
          </p>

          {/* PC Studio Primary CTA + Mobile Edition Offer CTA */}
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => onOpenCheckout('pc')}
              className="btn-warm-sheen inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-b from-[#F97316] to-[#D94E0B] px-6 text-[15px] font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/35 shadow-[0_14px_40px_rgba(234,88,12,0.28)] transition-all duration-150 hover:from-[#FB8229] hover:to-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:w-auto cursor-pointer"
            >
              <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{hero.primaryCta}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onOpenCheckout('mobile')}
              className="inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#F97316]/50 bg-[#1B120C] px-6 text-[15px] font-semibold text-[#FBF4EB] transition-colors duration-150 hover:border-[#F97316] hover:bg-[#261810] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:w-auto cursor-pointer"
            >
              <Smartphone className="h-4 w-4 shrink-0 text-[#FB923C]" aria-hidden="true" />
              <span>{hero.mobileCta}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#FDBA74]" aria-hidden="true" />
            </button>
          </div>

          {/* Launch Offers Summary (PC + Mobile) & Showcase Jump Link */}
          <div className="mx-auto mt-5 max-w-2xl rounded-xl border border-[#F5D6B8]/12 bg-[#120D0A]/90 px-4 py-3.5 text-left sm:px-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold text-[#FBF4EB]">
                  PC Studio · Full Local Workspace
                </span>
                <p className="font-mono-tabular text-xs text-[#FDBA74]">
                  <span className="mr-1.5 text-[#8E7968] line-through decoration-[#F97316]/75">
                    {formatNaira(pcPlan.regularPriceNgn)}
                  </span>
                  {formatNaira(pcPlan.priceNgn)} · First {slots.pcTotal} people ({slots.pcClaimed}/
                  {slots.pcTotal} taken · {pcRemainingSlots} left)
                </p>
              </div>
              <div className="flex flex-col gap-0.5 border-t border-[#F5D6B8]/10 pt-2.5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                <span className="text-xs font-semibold text-[#FBF4EB]">
                  Mobile Agent Edition · Phone + Antigravity
                </span>
                <p className="font-mono-tabular text-xs text-[#FDBA74]">
                  <span className="mr-1.5 text-[#8E7968] line-through decoration-[#F97316]/75">
                    {formatNaira(mobilePlan.regularPriceNgn)}
                  </span>
                  {formatNaira(mobilePlan.priceNgn)} · First {slots.mobileTotal} people (
                  {slots.mobileClaimed}/{slots.mobileTotal} taken · {mobileRemainingSlots} left)
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#B8A392] sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#FB923C]" aria-hidden="true" />
              <span>{hero.trustLine}</span>
            </span>
            <button
              type="button"
              onClick={onSeeWhatItCreates}
              className="inline-flex items-center gap-1.5 font-semibold text-[#FDBA74] transition-colors hover:text-[#FFF8F1] focus-visible:outline-none focus-visible:underline cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
              <span>{hero.secondaryCta}</span>
            </button>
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
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5D6B8]/10 bg-[#18110D] px-4 py-3 sm:gap-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#3A2A20]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#4E382A]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C2410C]/80" />
                </div>
                <span className="font-mono-tabular truncate text-xs text-[#B8A392]">
                  localhost:3000 · YT Automator Workspace
                </span>
              </div>

              {/* Interactive Workspace Focus Switcher */}
              <div
                role="tablist"
                aria-label="Preview studio focus"
                className="flex w-full items-center justify-between gap-1 rounded-lg border border-[#F5D6B8]/10 bg-[#0E0A08] p-1 sm:w-auto sm:justify-start"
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
                        'flex-1 whitespace-nowrap rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors duration-150 sm:flex-initial sm:px-3 sm:text-xs cursor-pointer',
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

            {/* Studio Main Body: 12-Col Real Product Showcase */}
            <div className="grid grid-cols-1 gap-5 p-4 sm:p-6 lg:grid-cols-12">
              {/* Primary 16:9 Interactive Preview Stage */}
              <div className="flex flex-col gap-4 lg:col-span-8">
                <div className="relative overflow-hidden rounded-xl border border-[#F97316]/40 bg-[#0A0706] ring-1 ring-[#F97316]/15">
                  {activeStudio === 'main' && (
                    <div className="relative aspect-[16/9] w-full bg-[#090706]">
                      <img
                        src={media.workspaceScreenshot}
                        alt="YT Automator local workspace showing Presets, Visual Storyboard, Motion Design Lab, and pixel fox guide"
                        fetchPriority="high"
                        decoding="async"
                        className="h-full w-full object-cover object-top"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxMedia({
                            src: media.workspaceScreenshot,
                            alt: 'YT Automator local workspace interface',
                            title: 'YT Automator Local Workspace',
                            caption:
                              'Runs locally on your computer with Presets, Visual Storyboard, Motion Design Lab, and built-in tab guides.',
                          })
                        }
                        aria-label="Inspect full-size workspace screenshot"
                        className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg border border-[#F5D6B8]/20 bg-[#090706]/85 px-2.5 py-1.5 text-xs font-medium text-[#FBF4EB] backdrop-blur-sm transition-colors hover:border-[#F97316]/60 hover:text-[#FDBA74] cursor-pointer"
                      >
                        <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Zoom</span>
                      </button>
                    </div>
                  )}

                  {activeStudio === 'showcase' && (
                    <div className="relative aspect-[16/9] w-full bg-black">
                      <FastVideoPlayer
                        key="hero-true-crime-video"
                        src={media.trueCrimeVideo}
                        poster={media.trueCrimePoster}
                        title="Flight 305 True Crime Showcase"
                        durationLabel="01:09"
                        eagerPoster
                      />
                    </div>
                  )}

                  {activeStudio === 'style' && (
                    <div className="relative aspect-[16/9] w-full bg-[#0B0807]">
                      <img
                        src={media.styleReapingImage}
                        alt="YT Automator Style Reaping comparison showing reference scenes vs original style output"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxMedia({
                            src: media.styleReapingImage,
                            alt: 'YT Automator Style Reaping side-by-side comparison',
                            title: 'Style Reaping — Reference vs. Original Direction',
                            caption:
                              'Studies permitted reference pacing, framing, and title timing to generate a reusable original style without copying.',
                          })
                        }
                        aria-label="Inspect full-size Style Reaping comparison"
                        className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg border border-[#F5D6B8]/20 bg-[#090706]/85 px-2.5 py-1.5 text-xs font-medium text-[#FBF4EB] backdrop-blur-sm transition-colors hover:border-[#F97316]/60 hover:text-[#FDBA74] cursor-pointer"
                      >
                        <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Full Comparison</span>
                      </button>
                    </div>
                  )}

                  {/* Bottom Preview Caption Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F5D6B8]/10 bg-[#140E0A] px-4 py-2.5 text-[11px] text-[#B8A392]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#FBF4EB]">
                      {activeStudio === 'main' && (
                        <>
                          <SlidersHorizontal className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                          <span>Actual YT Automator Workspace UI</span>
                        </>
                      )}
                      {activeStudio === 'showcase' && (
                        <>
                          <Film className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                          <span>Flight 305 — True Crime Documentary (Made with YT Automator)</span>
                        </>
                      )}
                      {activeStudio === 'style' && (
                        <>
                          <Palette className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                          <span>Style Reaping — Reference Study vs. Original Output</span>
                        </>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#FDBA74]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Preview &amp; approve visuals before final render</span>
                    </span>
                  </div>
                </div>

                {/* Authentic Multi-Track Editor Timeline */}
                <div className="rounded-xl border border-[#F5D6B8]/10 bg-[#0D0907] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9C8776]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#D8C7B7]">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                      <span>Local Project Timeline · Review Queue</span>
                    </span>
                    <span className="font-mono-tabular">1080p · 30fps · Local MP4 Export</span>
                  </div>

                  <div className="mt-3.5 space-y-2.5" aria-hidden="true">
                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-3 truncate text-[11px] text-[#9C8776] sm:col-span-2">
                        Scenes
                      </span>
                      <div className="col-span-9 grid grid-cols-10 gap-1.5 sm:col-span-10">
                        <div className="col-span-3 h-5 rounded bg-[#EA580C]/40 ring-1 ring-[#FB923C]/40" />
                        <div className="col-span-4 h-5 rounded bg-[#9A3412]/50 ring-1 ring-[#F97316]/25" />
                        <div className="col-span-3 h-5 rounded bg-[#C2410C]/45 ring-1 ring-[#FB923C]/30" />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-3 truncate text-[11px] text-[#9C8776] sm:col-span-2">
                        Voice-over
                      </span>
                      <div className="col-span-9 h-4 rounded bg-[#2A1D15] p-0.5 sm:col-span-10">
                        <div className="h-full w-4/5 rounded-sm bg-gradient-to-r from-[#F97316]/65 via-[#D97706]/55 to-[#EA580C]/65" />
                      </div>
                    </div>

                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-3 truncate text-[11px] text-[#9C8776] sm:col-span-2">
                        Captions
                      </span>
                      <div className="col-span-9 grid grid-cols-12 gap-1.5 sm:col-span-10">
                        <div className="col-span-3 h-3 rounded-sm bg-[#F5D6B8]/20" />
                        <div className="col-span-2 h-3 rounded-sm bg-[#F5D6B8]/25" />
                        <div className="col-span-4 h-3 rounded-sm bg-[#F5D6B8]/20" />
                        <div className="col-span-3 h-3 rounded-sm bg-[#F5D6B8]/15" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Studio Column: Playable Video Review + Working-on-Video Scene Sheet */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
                {/* Playable Video Review Card (reel_14a927f7.mp4) */}
                <div className="flex flex-col justify-between rounded-xl border border-[#F5D6B8]/12 bg-gradient-to-b from-[#1B130E] to-[#0E0A08] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#FBF4EB]">
                      <Film className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                      <span>Video Review · Made with Tool</span>
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#9C8776]">0:26 MP4</span>
                  </div>

                  <div className="mt-3 overflow-hidden rounded-lg border border-[#F5D6B8]/12 bg-black aspect-video">
                    <FastVideoPlayer
                      src={media.reelVideo}
                      poster={media.reelPoster}
                      title="The Iron Chronicle video review made with YT Automator"
                      durationLabel="0:26"
                      eagerPoster
                    />
                  </div>

                  <p className="mt-2.5 text-[11px] leading-relaxed text-[#B8A392]">
                    <strong className="font-medium text-[#FBF4EB]">The Iron Chronicle</strong> —
                    animated story scenes, captions, evidence board, and infographic rendered locally.
                  </p>
                </div>

                {/* Tool Working on a Video Card (image_4ca10dfa.webp) */}
                <div className="flex flex-col justify-between rounded-xl border border-[#F5D6B8]/12 bg-gradient-to-b from-[#1B130E] to-[#0E0A08] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#FBF4EB]">
                      <Layers className="h-3.5 w-3.5 text-[#FB923C]" aria-hidden="true" />
                      <span>Working on a Video · Scenes</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxMedia({
                          src: media.workingVideoImage,
                          alt: 'YT Automator storyboard scene sheet working on The Iron Chronicle',
                          title: 'Tool Working on a Video — Storyboard Scene Sheet',
                          caption:
                            'Generated scene strip reviewed frame-by-frame before synchronizing into the final MP4.',
                        })
                      }
                      className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[#FDBA74] hover:text-[#FFF8F1] cursor-pointer"
                    >
                      <Expand className="h-3 w-3" aria-hidden="true" />
                      <span>Zoom</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setLightboxMedia({
                        src: media.workingVideoImage,
                        alt: 'YT Automator storyboard scene sheet working on The Iron Chronicle',
                        title: 'Tool Working on a Video — Storyboard Scene Sheet',
                        caption:
                          'Generated scene strip reviewed frame-by-frame before synchronizing into the final MP4.',
                      })
                    }
                    aria-label="Enlarge storyboard scene grid"
                    className="group relative mt-3 block overflow-hidden rounded-lg border border-[#F5D6B8]/12 bg-[#0A0706] aspect-video cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                  >
                    <img
                      src={media.workingVideoImage}
                      alt="YT Automator generating storyboard scenes for The Iron Chronicle"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <p className="mt-2.5 text-[11px] leading-relaxed text-[#B8A392]">
                    Scene-by-scene contact sheet laid out so you approve or regenerate before export.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MediaLightbox
        open={Boolean(lightboxMedia)}
        src={lightboxMedia?.src || ''}
        alt={lightboxMedia?.alt || ''}
        title={lightboxMedia?.title || ''}
        caption={lightboxMedia?.caption}
        onClose={() => setLightboxMedia(null)}
      />
    </section>
  );
};
