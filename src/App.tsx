import React, { useCallback, useEffect, useState } from 'react';
import { HeroSection } from '@/src/components/HeroSection';
import { FeaturesSection } from '@/src/components/FeaturesSection';
import { HowItWorksSection } from '@/src/components/HowItWorksSection';
import { StoryboardSpotlightSection } from '@/src/components/StoryboardSpotlightSection';
import { CreatorControlSection } from '@/src/components/CreatorControlSection';
import { RequirementsSection } from '@/src/components/RequirementsSection';
import { IncludedSection } from '@/src/components/IncludedSection';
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

const DEFAULT_DOCUMENT_TITLE = `YT Automator — Local Video Automation (${formatNaira(
  SITE_CONFIG.pricing.plans.pc.priceNgn
)} One-Time)`;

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

  const policySlug = resolvePolicySlug(route.pathname);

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
    if (route.pathname === '/') {
      return fetchPublicConfig(true);
    }
    return undefined;
  }, [route.pathname, fetchPublicConfig]);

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
  }, [policySlug, route.pathname]);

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

  const handleSeeWhatItCreates = useCallback(() => {
    const gallery = document.getElementById('previews') || document.getElementById('storyboard');
    if (gallery) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      gallery.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }, []);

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

  if (route.pathname.replace(/\/+$/, '') === '/success') {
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

  return (
    <div className="min-h-screen bg-[#090706] text-[#FBF4EB]">
      <main>
        <HeroSection
          slots={slots}
          onOpenCheckout={handleOpenCheckout}
          onSeeWhatItCreates={handleSeeWhatItCreates}
        />
        <StoryboardSpotlightSection />
        <HowItWorksSection />
        <FeaturesSection />
        <CreatorControlSection />
        <RequirementsSection />
        <IncludedSection />
        <PricingSection slots={slots} onOpenCheckout={handleOpenCheckout} />
        <FaqSection />
        <FinalCtaAndFooter
          slots={slots}
          onOpenCheckout={handleOpenCheckout}
          onNavigate={navigateTo}
          supportEmail={supportEmail}
          supportWhatsapp={supportWhatsapp}
        />
      </main>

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
