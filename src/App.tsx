import React, { useCallback, useEffect, useState } from 'react';
import { SiteHeader } from '@/src/components/SiteHeader';
import { HeroSection } from '@/src/components/HeroSection';
import { StyleLibrarySection } from '@/src/components/StyleLibrarySection';
import { StylesGalleryPage } from '@/src/components/StylesGalleryPage';
import { HowItWorksSection } from '@/src/components/HowItWorksSection';
import { StoryboardSpotlightSection } from '@/src/components/StoryboardSpotlightSection';
import { FeaturesSection } from '@/src/components/FeaturesSection';
import { RequirementsSection } from '@/src/components/RequirementsSection';
import { PricingSection } from '@/src/components/PricingSection';
import { FaqSection } from '@/src/components/FaqSection';
import { FinalCtaAndFooter } from '@/src/components/FinalCtaAndFooter';
import { CheckoutModal } from '@/src/components/CheckoutModal';
import { PaymentSuccessPage } from '@/src/components/PaymentSuccessPage';
import { PolicyPage } from '@/src/components/PolicyPage';
import {
  PRIVACY_PAGE,
  REFUNDS_PAGE,
  SUPPORT_PAGE,
  TERMS_PAGE,
  resolvePolicySlug,
} from '@/src/config/policyContent';
import {
  DEFAULT_LAUNCH_SLOTS,
  SITE_CONFIG,
  formatNaira,
  type CheckoutPlanId,
  type LaunchSlotCounts,
} from '@/src/config/siteConfig';
import { captureUtmParams, initTikTokPixel } from '@/src/lib/analytics';

interface RouteState {
  pathname: string;
  reference: string | null;
}

const DEFAULT_DOCUMENT_TITLE = `YT Automator — PC Studio (${formatNaira(
  SITE_CONFIG.pricing.plans.pc.priceNgn
)}) & Mobile Agent Edition (${formatNaira(SITE_CONFIG.pricing.plans.mobile.priceNgn)})`;

function readCurrentRoute(): RouteState {
  if (typeof window === 'undefined') {
    return { pathname: '/', reference: null };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    pathname: window.location.pathname,
    reference: params.get('reference') || params.get('trxref'),
  };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(readCurrentRoute);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<CheckoutPlanId>('pc');
  const [supportEmail, setSupportEmail] = useState<string>(SITE_CONFIG.support.email);
  const [supportWhatsapp, setSupportWhatsapp] = useState<string>(SITE_CONFIG.support.whatsappUrl);
  const [slots, setSlots] = useState<LaunchSlotCounts>(DEFAULT_LAUNCH_SLOTS);

  const normalizedPath = route.pathname.replace(/\/+$/, '') || '/';
  const policySlug = resolvePolicySlug(route.pathname);
  const isStylesGallery = normalizedPath === '/styles';

  const fetchPublicConfig = useCallback((forceFresh = false) => {
    let cancelled = false;
    const endpoint = forceFresh ? '/api/config/public?fresh=1' : '/api/config/public';
    fetch(endpoint, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          cfg: {
            tiktokPixelId?: string;
            supportEmail?: string;
            supportWhatsapp?: string;
            slots?: Partial<LaunchSlotCounts>;
          } | null
        ) => {
          if (cancelled || !cfg) return;
          if (cfg.tiktokPixelId) {
            initTikTokPixel(cfg.tiktokPixelId);
          }
          if (cfg.supportEmail) {
            setSupportEmail(cfg.supportEmail);
          }
          if (cfg.supportWhatsapp) {
            setSupportWhatsapp(cfg.supportWhatsapp);
          }
          if (cfg.slots && typeof cfg.slots === 'object') {
            setSlots((prev) => ({
              pcClaimed:
                typeof cfg.slots?.pcClaimed === 'number' ? cfg.slots.pcClaimed : prev.pcClaimed,
              pcTotal: typeof cfg.slots?.pcTotal === 'number' ? cfg.slots.pcTotal : prev.pcTotal,
              mobileClaimed:
                typeof cfg.slots?.mobileClaimed === 'number'
                  ? cfg.slots.mobileClaimed
                  : prev.mobileClaimed,
              mobileTotal:
                typeof cfg.slots?.mobileTotal === 'number'
                  ? cfg.slots.mobileTotal
                  : prev.mobileTotal,
            }));
          }
        }
      )
      .catch(() => {
        // Gracefully ignore when offline or static preview
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    captureUtmParams();
    return fetchPublicConfig(false);
  }, [fetchPublicConfig]);

  useEffect(() => {
    if (normalizedPath === '/') {
      return fetchPublicConfig(true);
    }
    return undefined;
  }, [normalizedPath, fetchPublicConfig]);

  useEffect(() => {
    const onPopState = () => setRoute(readCurrentRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (policySlug === 'terms') {
      document.title = TERMS_PAGE.documentTitle;
    } else if (policySlug === 'privacy') {
      document.title = PRIVACY_PAGE.documentTitle;
    } else if (policySlug === 'refunds') {
      document.title = REFUNDS_PAGE.documentTitle;
    } else if (policySlug === 'support') {
      document.title = SUPPORT_PAGE.documentTitle;
    } else if (isStylesGallery) {
      document.title = 'Verified Style Previews — YT Automator';
    } else {
      document.title = DEFAULT_DOCUMENT_TITLE;
    }

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', canonicalUrl);
  }, [policySlug, isStylesGallery, route.pathname]);

  const navigateTo = useCallback((url: string) => {
    window.history.pushState({}, '', url);
    setRoute(readCurrentRoute());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleOpenCheckout = useCallback((plan?: CheckoutPlanId) => {
    const safePlan: CheckoutPlanId = plan === 'mobile' ? 'mobile' : 'pc';
    setCheckoutPlan(safePlan);
    setCheckoutOpen(true);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

  const handleSeeWhatItCreates = useCallback(() => {
    scrollToSection('styles');
  }, [scrollToSection]);

  const handleCompareEditions = useCallback(() => {
    scrollToSection('pricing');
  }, [scrollToSection]);

  const handleNavigateToSuccess = useCallback(
    (reference: string) => {
      navigateTo(`/success?reference=${encodeURIComponent(reference)}`);
    },
    [navigateTo]
  );

  const handleReturnHome = useCallback(() => {
    navigateTo('/');
  }, [navigateTo]);

  const handleRetryFromFailedSuccess = useCallback(() => {
    navigateTo('/');
    setCheckoutOpen(true);
  }, [navigateTo]);

  if (normalizedPath === '/success') {
    return (
      <PaymentSuccessPage
        reference={route.reference}
        onReturnHome={handleReturnHome}
        onRetryCheckout={handleRetryFromFailedSuccess}
      />
    );
  }

  if (policySlug) {
    return <PolicyPage slug={policySlug} onNavigate={navigateTo} />;
  }

  if (isStylesGallery) {
    return (
      <>
        <StylesGalleryPage
          onNavigate={navigateTo}
          onOpenCheckout={handleOpenCheckout}
          supportEmail={supportEmail}
          supportWhatsapp={supportWhatsapp}
        />
        <CheckoutModal
          open={checkoutOpen}
          initialPlan={checkoutPlan}
          slots={slots}
          onClose={() => setCheckoutOpen(false)}
          onNavigateToSuccess={handleNavigateToSuccess}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0807] text-[#F8EFE5]">
      <SiteHeader onOpenCheckout={handleOpenCheckout} />

      <main>
        {/* Top grid zone: subtle 48px desktop / 32px mobile grid at ~4% opacity fading smoothly before pricing */}
        <div className="relative overflow-x-clip">
          <div
            className="bg-studio-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_0%,#000_78%,transparent_100%)]"
            aria-hidden="true"
          />
          <HeroSection
            onSeeWhatItCreates={handleSeeWhatItCreates}
            onCompareEditions={handleCompareEditions}
          />
          <StyleLibrarySection onBrowsePreviews={() => navigateTo('/styles')} />
          <HowItWorksSection />
          <StoryboardSpotlightSection />
          <FeaturesSection />
        </div>

        {/* Clean flat surface zone (grid faded out before pricing) */}
        <RequirementsSection />
        <PricingSection slots={slots} onOpenCheckout={handleOpenCheckout} />
        <FaqSection />
      </main>

      <FinalCtaAndFooter
        onNavigate={navigateTo}
        supportEmail={supportEmail}
        supportWhatsapp={supportWhatsapp}
      />

      <CheckoutModal
        open={checkoutOpen}
        initialPlan={checkoutPlan}
        slots={slots}
        onClose={() => setCheckoutOpen(false)}
        onNavigateToSuccess={handleNavigateToSuccess}
      />
    </div>
  );
}
