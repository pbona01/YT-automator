import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  Mail,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { PixelFox } from '@/src/components/PixelFox';
import {
  POLICY_META,
  POLICY_NAV_ITEMS,
  PRIVACY_PAGE,
  REFUNDS_PAGE,
  SUPPORT_PAGE,
  TERMS_PAGE,
  type PolicySection,
  type PolicySlug,
} from '@/src/config/policyContent';
import { cn } from '@/src/lib/utils';

interface PolicyPageProps {
  slug: PolicySlug;
  onNavigate: (path: string) => void;
}

function isPlainLeftClick(e: React.MouseEvent<HTMLAnchorElement>): boolean {
  return (
    e.button === 0 &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.shiftKey &&
    !e.altKey
  );
}

const PolicySectionList: React.FC<{ sections: PolicySection[] }> = ({ sections }) => {
  return (
    <div className="mt-10 divide-y divide-[#F5D6B8]/[0.09] border-t border-[#F5D6B8]/[0.09]">
      {sections.map((section) => (
        <section key={section.number} className="py-7 sm:py-8">
          <div className="flex items-baseline gap-3">
            <span className="font-mono-tabular shrink-0 text-sm font-semibold text-[#FB923C]">
              {section.number}.
            </span>
            <h2 className="text-xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-2xl">
              {section.heading}
            </h2>
          </div>

          <div className="mt-3.5 space-y-3 pl-0 text-[15px] leading-relaxed text-[#D8C7B7] sm:pl-7 sm:text-base">
            {section.paragraphs?.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}

            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2.5 pt-1">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <span
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F97316]"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}

            {section.emphasisNote && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#F97316]/30 bg-[#1B120C] px-4 py-3.5 text-sm leading-relaxed text-[#FDE6CE]">
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#FB923C]"
                  aria-hidden="true"
                />
                <p>{section.emphasisNote}</p>
              </div>
            )}

            {section.contactEmail && (
              <div className="pt-1">
                <a
                  href={`mailto:${POLICY_META.supportEmail}`}
                  className="inline-flex items-center gap-2 font-medium text-[#FB923C] underline decoration-[#F97316]/45 underline-offset-4 transition-colors hover:text-[#FDBA74]"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{POLICY_META.supportEmail}</span>
                </a>
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
};

export const PolicyPage: React.FC<PolicyPageProps> = ({ slug, onNavigate }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleLinkClick = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(POLICY_META.supportEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard may be restricted in some webviews
    }
  };

  const pageHeader =
    slug === 'terms'
      ? { title: TERMS_PAGE.pageTitle, subtitle: TERMS_PAGE.intro }
      : slug === 'privacy'
        ? { title: PRIVACY_PAGE.pageTitle, subtitle: PRIVACY_PAGE.intro }
        : slug === 'refunds'
          ? { title: REFUNDS_PAGE.pageTitle, subtitle: null }
          : { title: SUPPORT_PAGE.pageTitle, subtitle: SUPPORT_PAGE.heroText };

  return (
    <div className="min-h-screen bg-[#090706] text-[#FBF4EB] flex flex-col">
      {/* Top Bar: Small Fox Logo + YT Automator + Back to Home */}
      <header className="sticky top-0 z-30 border-b border-[#F5D6B8]/[0.08] bg-[#090706]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[70px] w-full max-w-[1040px] items-center justify-between gap-4 px-5 sm:px-8">
          <a
            href="/"
            onClick={handleLinkClick('/')}
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
            aria-label="YT Automator home"
          >
            <BrandMark />
          </a>

          <a
            href="/"
            onClick={handleLinkClick('/')}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#F5D6B8]/14 bg-[#16100C] px-3.5 text-sm font-medium text-[#E7D8C9] transition-colors hover:border-[#F97316]/40 hover:bg-[#1E1510] hover:text-[#FBF4EB]"
          >
            <ArrowLeft className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
            <span>Back to Home</span>
          </a>
        </div>
      </header>

      {/* Main Readable Policy Content */}
      <main className="relative flex-1 overflow-hidden">
        {/* Subtle top warm ambient studio grid */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[340px] bg-studio-grid opacity-55 [mask-image:linear-gradient(to_bottom,#000_25%,transparent_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-32 left-1/2 h-[320px] w-[580px] -translate-x-1/2 rounded-full bg-[#C2410C]/16 blur-[140px]"
          aria-hidden="true"
        />

        <article className="relative z-10 mx-auto w-full max-w-[820px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
          {/* Policy Page Switcher */}
          <nav
            aria-label="Policy pages"
            className="flex flex-wrap items-center gap-2 border-b border-[#F5D6B8]/[0.09] pb-6"
          >
            {POLICY_NAV_ITEMS.map((item) => {
              const active = item.slug === slug;
              return (
                <a
                  key={item.slug}
                  href={item.path}
                  onClick={handleLinkClick(item.path)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-[#EA580C] text-[#FFF9F4] ring-1 ring-[#FDBA74]/30'
                      : 'border border-[#F5D6B8]/10 bg-[#140E0B] text-[#CBB7A4] hover:border-[#F97316]/35 hover:text-[#FBF4EB]'
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Header Block */}
          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8A392] sm:text-sm">
              <span className="font-medium text-[#FB923C]">
                {POLICY_META.brandName} · {POLICY_META.community}
              </span>
              <span className="font-mono-tabular text-[#CBB7A4]">
                Last updated: {POLICY_META.lastUpdated}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
              {pageHeader.title}
            </h1>

            {pageHeader.subtitle && (
              <p className="mt-4 text-base leading-relaxed text-[#D8C7B7] sm:text-lg">
                {pageHeader.subtitle}
              </p>
            )}
          </div>

          {/* PAGE 1: TERMS */}
          {slug === 'terms' && <PolicySectionList sections={TERMS_PAGE.sections} />}

          {/* PAGE 2: PRIVACY */}
          {slug === 'privacy' && <PolicySectionList sections={PRIVACY_PAGE.sections} />}

          {/* PAGE 3: REFUNDS */}
          {slug === 'refunds' && (
            <>
              <div className="mt-7 flex items-start gap-3.5 rounded-2xl border border-[#F97316]/35 bg-[#1B120C] p-5 sm:p-6">
                <Info
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#FB923C]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#FB923C]">
                    Summary
                  </p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#FBF4EB] sm:text-base">
                    {REFUNDS_PAGE.summaryHighlight}
                  </p>
                </div>
              </div>

              <PolicySectionList sections={REFUNDS_PAGE.sections} />
            </>
          )}

          {/* PAGE 4: SUPPORT */}
          {slug === 'support' && (
            <div className="mt-8 space-y-6">
              {/* Primary Support Email Card */}
              <div className="rounded-2xl border border-[#F97316]/30 bg-[#16100C] p-6 sm:p-7">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F97316]/30 bg-[#21150E] sm:h-11 sm:w-11">
                      <PixelFox size={24} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#FB923C]">Direct Support Email</p>
                      <a
                        href={`mailto:${POLICY_META.supportEmail}?subject=${encodeURIComponent(
                          'YT Automator Support Request'
                        )}`}
                        className="mt-0.5 block truncate text-[15px] font-bold text-[#FBF4EB] transition-colors hover:text-[#FDBA74] sm:text-xl"
                      >
                        {POLICY_META.supportEmail}
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={`mailto:${POLICY_META.supportEmail}?subject=${encodeURIComponent(
                        'YT Automator Support Request'
                      )}`}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 text-sm font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/30 transition-colors hover:bg-[#F97316]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Email Support</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#F5D6B8]/14 bg-[#1E1610] px-3.5 text-sm font-medium text-[#E7D8C9] transition-colors hover:bg-[#2A1E16] hover:text-[#FBF4EB] cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
                          <span>Copy email</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Expected Response Wording */}
                <div className="mt-5 flex items-start gap-2.5 border-t border-[#F5D6B8]/10 pt-4 text-sm leading-relaxed text-[#CBB7A4]">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#FB923C]"
                    aria-hidden="true"
                  />
                  <p>{SUPPORT_PAGE.responseTimeText}</p>
                </div>
              </div>

              {/* Security Warning */}
              <div className="flex items-start gap-3.5 rounded-2xl border border-[#F97316]/40 bg-[#1D120B] p-5 sm:p-6">
                <ShieldAlert
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#FB923C]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-base font-bold text-[#FBF4EB]">Security reminder</h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#FDE6CE] sm:text-[15px]">
                    {SUPPORT_PAGE.securityWarning}
                  </p>
                </div>
              </div>

              {/* Support Checklist */}
              <section className="rounded-2xl border border-[#F5D6B8]/12 bg-[#140E0B] p-6 sm:p-7">
                <h2 className="text-xl font-bold tracking-[-0.015em] text-[#FBF4EB]">
                  {SUPPORT_PAGE.checklistTitle}
                </h2>
                <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-[#D8C7B7]">
                  {SUPPORT_PAGE.checklist.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#FB923C]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Common Quick Fixes */}
              <section className="rounded-2xl border border-[#F5D6B8]/12 bg-[#140E0B] p-6 sm:p-7">
                <div className="flex items-center gap-2.5">
                  <Wrench className="h-5 w-5 text-[#FB923C]" aria-hidden="true" />
                  <h2 className="text-xl font-bold tracking-[-0.015em] text-[#FBF4EB]">
                    {SUPPORT_PAGE.quickFixesTitle}
                  </h2>
                </div>
                <ol className="mt-4 space-y-3 text-[15px] leading-relaxed text-[#D8C7B7]">
                  {SUPPORT_PAGE.quickFixes.map((fix, index) => (
                    <li key={fix} className="flex items-start gap-3">
                      <span className="font-mono-tabular mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#F97316]/30 bg-[#1F140E] text-xs font-semibold text-[#FDBA74]">
                        {index + 1}
                      </span>
                      <span>{fix}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          )}

          {/* Bottom Back to Home Link */}
          <div className="mt-12 border-t border-[#F5D6B8]/[0.09] pt-8">
            <a
              href="/"
              onClick={handleLinkClick('/')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#FB923C] transition-colors hover:text-[#FDBA74]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to YT Automator home page</span>
            </a>
          </div>
        </article>
      </main>

      {/* Policy Footer linking Terms, Privacy, Refund Policy, and Support */}
      <footer className="border-t border-[#F5D6B8]/[0.08] bg-[#0B0807] py-10">
        <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <a
              href="/"
              onClick={handleLinkClick('/')}
              className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
              aria-label="YT Automator home"
            >
              <BrandMark />
            </a>

            <nav aria-label="Policy footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              {POLICY_NAV_ITEMS.map((item) => (
                <a
                  key={item.slug}
                  href={item.path}
                  onClick={handleLinkClick(item.path)}
                  className={cn(
                    'transition-colors',
                    item.slug === slug
                      ? 'font-semibold text-[#FB923C]'
                      : 'text-[#CBB7A4] hover:text-[#FBF4EB]'
                  )}
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex flex-col items-start justify-between gap-2 border-t border-[#F5D6B8]/[0.08] pt-5 text-xs text-[#9C8776] sm:flex-row sm:items-center">
            <p>{POLICY_META.copyright}</p>
            <a
              href={`mailto:${POLICY_META.supportEmail}`}
              className="transition-colors hover:text-[#FBF4EB]"
            >
              {POLICY_META.supportEmail}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
