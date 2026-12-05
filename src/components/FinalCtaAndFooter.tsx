import React, { useEffect, useState } from 'react';
import { ArrowRight, Laptop, Mail, MessageCircle, Smartphone } from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { PixelFox } from '@/src/components/PixelFox';
import { POLICY_META, POLICY_NAV_ITEMS } from '@/src/config/policyContent';
import {
  SITE_CONFIG,
  formatNaira,
  type CheckoutPlanId,
  type LaunchSlotCounts,
} from '@/src/config/siteConfig';

interface FinalCtaAndFooterProps {
  slots: LaunchSlotCounts;
  onOpenCheckout: (plan?: CheckoutPlanId) => void;
  onNavigate: (path: string) => void;
  supportEmail: string;
  supportWhatsapp: string;
}

function isPlainLeftClick(e: React.MouseEvent<HTMLAnchorElement>): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

export const FinalCtaAndFooter: React.FC<FinalCtaAndFooterProps> = ({
  slots,
  onOpenCheckout,
  onNavigate,
  supportEmail,
  supportWhatsapp,
}) => {
  const [showStickyMobileCta, setShowStickyMobileCta] = useState(false);

  const pcPlan = SITE_CONFIG.pricing.plans.pc;
  const mobilePlan = SITE_CONFIG.pricing.plans.mobile;
  const pcRemainingSlots = Math.max(0, slots.pcTotal - slots.pcClaimed);
  const mobileRemainingSlots = Math.max(0, slots.mobileTotal - slots.mobileClaimed);

  useEffect(() => {
    const onScroll = () => {
      setShowStickyMobileCta(window.scrollY > 560);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <>
      {/* Final CTA Band with Subtle Pixel Fox Mascot */}
      <section className="relative overflow-hidden border-t border-[#F5D6B8]/[0.08] bg-[#110C09] py-24 sm:py-32">
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 h-[320px] w-[580px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C2410C]/16 blur-[140px]"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-3xl px-5 text-center sm:px-8">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F97316]/30 bg-[#1B120C]">
            <PixelFox size={36} label="YT Automator pixel fox" />
          </div>

          <h2 className="mt-6 text-balance text-3xl font-extrabold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
            Build faster. Keep creative control.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#CBB7A4] sm:text-lg">
            Run Full PC Studio locally on your computer, or create from your phone with Mobile Agent
            Edition inside Antigravity.
          </p>

          <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => onOpenCheckout('pc')}
              className="btn-warm-sheen inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F97316] to-[#D94E0B] px-4 py-3 text-center text-sm font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/35 shadow-[0_14px_38px_rgba(234,88,12,0.28)] transition-all duration-150 hover:from-[#FB8229] hover:to-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:w-auto sm:whitespace-nowrap sm:px-6 sm:text-[15px] cursor-pointer"
            >
              <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{pcPlan.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onOpenCheckout('mobile')}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#F97316]/50 bg-[#1B120C] px-4 py-3 text-center text-sm font-semibold text-[#FBF4EB] transition-colors duration-150 hover:border-[#F97316] hover:bg-[#261810] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:w-auto sm:whitespace-nowrap sm:px-6 sm:text-[15px] cursor-pointer"
            >
              <Smartphone className="h-4 w-4 shrink-0 text-[#FB923C]" aria-hidden="true" />
              <span>{mobilePlan.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#FDBA74]" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-4 font-mono-tabular text-xs text-[#CBB7A4] sm:text-sm">
            PC:{' '}
            <span className="mr-1 text-[#A89584] line-through decoration-[#F97316]/80">
              {formatNaira(pcPlan.regularPriceNgn)}
            </span>
            {formatNaira(pcPlan.priceNgn)} ({pcRemainingSlots} of {slots.pcTotal} slots left) ·
            Mobile:{' '}
            <span className="mr-1 text-[#A89584] line-through decoration-[#F97316]/80">
              {formatNaira(mobilePlan.regularPriceNgn)}
            </span>
            {formatNaira(mobilePlan.priceNgn)} ({mobileRemainingSlots} of {slots.mobileTotal} slots
            left)
          </p>
        </div>
      </section>

      {/* Quiet Studio Footer */}
      <footer className="border-t border-[#F5D6B8]/[0.08] bg-[#090706] pt-16 pb-24 md:pb-16">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandMark />
              <p className="mt-2.5 text-xs font-medium text-[#FB923C]">
                {SITE_CONFIG.brand.community}
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#CBB7A4]">
                {SITE_CONFIG.brand.footerTagline}
              </p>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-sm font-semibold text-[#FBF4EB]">Support</h3>
              <ul className="mt-4 space-y-3 text-sm text-[#CBB7A4]">
                <li>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="inline-flex items-center gap-2 transition-colors hover:text-[#FBF4EB]"
                  >
                    <Mail className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
                    <span>{supportEmail}</span>
                  </a>
                </li>
                {supportWhatsapp && (
                  <li>
                    <a
                      href={supportWhatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 transition-colors hover:text-[#FBF4EB]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
                      <span>{SITE_CONFIG.support.whatsappLabel}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-sm font-semibold text-[#FBF4EB]">Policies &amp; Support</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#CBB7A4]">
                {POLICY_NAV_ITEMS.map((item) => (
                  <li key={item.slug}>
                    <a
                      href={item.path}
                      onClick={handleLinkClick(item.path)}
                      className="transition-colors hover:text-[#FBF4EB]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-14 space-y-3 border-t border-[#F5D6B8]/[0.08] pt-6 text-xs leading-relaxed text-[#9C8776]">
            <p>{SITE_CONFIG.brand.disclaimer}</p>
            <div className="flex flex-col items-start justify-between gap-2 pt-1 sm:flex-row sm:items-center">
              <p>{POLICY_META.copyright}</p>
              <p>PC Studio &amp; Mobile Agent Edition · Secure one-time checkout via Paystack.</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Compact Sticky Mobile CTA with safe-area clearance */}
      {showStickyMobileCta && (
        <div className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#F5D6B8]/14 bg-[#110C09]/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-lg md:hidden">
          <div className="mx-auto flex max-w-md items-center justify-between gap-2.5">
            <div className="min-w-0">
              <p className="font-mono-tabular truncate text-[11px] font-medium text-[#D8C7B7]">
                Mobile {mobileRemainingSlots}/{slots.mobileTotal} · PC {pcRemainingSlots}/
                {slots.pcTotal} left
              </p>
              <p className="font-mono-tabular truncate text-xs font-bold text-[#FBF4EB]">
                Mobile {formatNaira(mobilePlan.priceNgn)} · PC {formatNaira(pcPlan.priceNgn)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenCheckout('mobile')}
              className="btn-warm-sheen inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#EA580C] px-3.5 text-sm font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/30 hover:bg-[#F97316] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] cursor-pointer"
            >
              <span>Get Access</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
