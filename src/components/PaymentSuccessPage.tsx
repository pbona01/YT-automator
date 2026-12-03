import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Mail,
  MessageCircle,
  XCircle,
} from 'lucide-react';
import { BrandMark } from '@/src/components/BrandMark';
import { PixelFox } from '@/src/components/PixelFox';
import { SITE_CONFIG, formatNaira } from '@/src/config/siteConfig';
import { trackVerifiedPurchase } from '@/src/lib/analytics';

interface VerifyResponse {
  ok: boolean;
  verified: boolean;
  testMode?: boolean;
  plan?: 'pc' | 'mobile';
  planLabel?: string;
  reference?: string;
  fullName?: string;
  email?: string;
  githubUsername?: string;
  amountPaidNgn?: number;
  paymentDate?: string;
  welcomeEmailStatus?: 'Not Sent' | 'Sent' | 'Failed' | 'Skipped (Unconfigured)';
  supportEmail?: string;
  supportWhatsapp?: string;
  error?: string;
}

interface PaymentSuccessPageProps {
  reference: string | null;
  onReturnHome: () => void;
  onRetryCheckout: () => void;
}

export const PaymentSuccessPage: React.FC<PaymentSuccessPageProps> = ({
  reference,
  onReturnHome,
  onRetryCheckout,
}) => {
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<VerifyResponse | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function verifyPayment() {
      if (!reference) {
        setResult({
          ok: false,
          verified: false,
          error: 'No payment reference was provided in the URL.',
        });
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(
          `/api/payment/verify?reference=${encodeURIComponent(reference)}`,
          { method: 'GET' }
        );
        const rawText = await res.text();
        let data: VerifyResponse;
        try {
          data = rawText
            ? (JSON.parse(rawText) as VerifyResponse)
            : { ok: false, verified: false, error: `Empty response (HTTP ${res.status}).` };
        } catch {
          data = {
            ok: false,
            verified: false,
            reference,
            error: `Verification server returned an unexpected response (HTTP ${res.status}). Please refresh or contact support with your reference.`,
          };
        }
        if (!cancelled) {
          setResult(data);
          if (data.verified && data.reference) {
            trackVerifiedPurchase(
              data.reference,
              data.amountPaidNgn || SITE_CONFIG.pricing.initialPriceNgn
            );
          }
        }
      } catch {
        if (!cancelled) {
          setResult({
            ok: false,
            verified: false,
            reference,
            error:
              'We could not reach the verification server right now. Please refresh or contact support with your payment reference.',
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    verifyPayment();
    return () => {
      cancelled = true;
    };
  }, [reference]);

  const supportEmail = result?.supportEmail || SITE_CONFIG.support.email;
  const supportWhatsapp = result?.supportWhatsapp || SITE_CONFIG.support.whatsappUrl;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#090706] text-[#FBF4EB]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 left-1/2 h-[420px] w-[580px] -translate-x-1/2 rounded-full bg-[#C2410C]/16 blur-[140px]" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-[1200px] items-center justify-between px-5 py-6 sm:px-8">
        <button
          type="button"
          onClick={onReturnHome}
          className="cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
          aria-label="Return to YT Automator homepage"
        >
          <BrandMark />
        </button>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[680px] flex-col px-5 pt-4 pb-20 sm:px-8">
        {loading ? (
          <div className="rounded-2xl border border-[#F5D6B8]/12 bg-[#16100C] p-10 text-center">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F97316]/30 bg-[#1F150E]">
              <PixelFox size={36} animated label="Verifying payment" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-[#FBF4EB]">Verifying your payment...</h1>
            <p className="mt-2 text-sm text-[#CBB7A4]">
              Confirming your one-time Paystack transaction. Please hold on.
            </p>
          </div>
        ) : result?.verified ? (
          <div className="relative overflow-hidden rounded-2xl border border-[#F97316]/30 bg-[#16100C] p-7 shadow-2xl sm:p-9">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F97316]/65 to-transparent"
              aria-hidden="true"
            />
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.015em] text-[#FBF4EB] sm:text-4xl">
              Payment confirmed.
            </h1>
            <p className="mt-2 text-base text-[#CBB7A4]">
              Welcome to YT Automator through {SITE_CONFIG.brand.community}.
            </p>

            {/* Verified Payment Summary */}
            <div className="mt-7 space-y-3 border-y border-[#F5D6B8]/10 py-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#9C8776]">Payment Status</span>
                <span className="font-semibold text-emerald-400">
                  Verified Paid{result.testMode ? ' (Test Preview)' : ''}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#9C8776]">Edition</span>
                <span className="font-semibold text-[#FBF4EB]">
                  {result.planLabel || (result.plan === 'mobile' ? 'Mobile Edition' : 'PC Edition')}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#9C8776]">Order Reference</span>
                <span className="font-mono-tabular text-xs font-semibold text-[#FDBA74] sm:text-sm">
                  {result.reference}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#9C8776]">One-Time Payment</span>
                <span className="font-mono-tabular font-semibold text-[#FBF4EB]">
                  {formatNaira(result.amountPaidNgn || SITE_CONFIG.pricing.initialPriceNgn)}
                </span>
              </div>
              {result.githubUsername && result.githubUsername !== 'N/A (Mobile)' && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#9C8776]">GitHub Username Submitted</span>
                  <span className="font-mono-tabular text-[#E7D8C9]">{result.githubUsername}</span>
                </div>
              )}
            </div>

            {/* Onboarding Email Status */}
            {result.welcomeEmailStatus === 'Sent' ? (
              <div className="mt-6 rounded-xl border border-[#F97316]/25 bg-[#23140B] p-4 text-sm text-[#E7D8C9]">
                <p className="font-semibold text-[#FBF4EB]">Onboarding email sent</p>
                <p className="mt-1 text-xs leading-relaxed text-[#CBB7A4]">
                  We sent setup guidance to{' '}
                  <span className="font-medium text-[#FBF4EB]">{result.email}</span>. Check your
                  inbox or spam folder if it takes a minute to arrive.
                </p>
              </div>
            ) : result.welcomeEmailStatus === 'Skipped (Unconfigured)' ? (
              <div className="mt-6 rounded-xl border border-[#F97316]/25 bg-[#23140B] p-4 text-sm text-[#E7D8C9]">
                <p className="font-semibold text-[#FBF4EB]">
                  Order recorded for Bene Mentorship onboarding
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#CBB7A4]">
                  Save your order reference above. We will use{' '}
                  <span className="font-medium text-[#FBF4EB]">{result.email}</span>{' '}
                  {result.plan === 'mobile'
                    ? 'and your submitted WhatsApp number to send your Mobile Edition access and onboarding details.'
                    : 'and your submitted GitHub username to send your private repository invite and onboarding details.'}
                </p>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-950/25 p-4 text-sm text-amber-100">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#FBF4EB]">
                      Your payment is confirmed — email delivery needs attention
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-amber-100/85">
                      Please contact support with your reference{' '}
                      <span className="font-mono-tabular font-semibold text-[#FBF4EB]">
                        {result.reference}
                      </span>{' '}
                      so we can send your onboarding guide directly.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Next Steps */}
            <div className="mt-7 border-t border-[#F5D6B8]/10 pt-6">
              <h2 className="text-base font-semibold text-[#FBF4EB]">What happens next</h2>
              <ol className="mt-4 space-y-3.5 text-sm leading-relaxed text-[#CBB7A4]">
                <li>
                  <strong className="text-[#FBF4EB]">1. Join the private community:</strong>{' '}
                  Request access to Bene Mentorship on Whop using the link below (1 month of free
                  private community access is included with your payment).
                </li>
                {result.plan === 'mobile' ? (
                  <>
                    <li>
                      <strong className="text-[#FBF4EB]">2. Mobile Edition onboarding:</strong>{' '}
                      Your mobile access and setup walkthrough will be shared using the WhatsApp
                      number and email you submitted at checkout.
                    </li>
                    <li>
                      <strong className="text-[#FBF4EB]">3. Start creating on your phone:</strong>{' '}
                      Follow the Mobile Edition guide inside Bene Mentorship to get running right on
                      your phone.
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <strong className="text-[#FBF4EB]">2. Private GitHub repository invite:</strong>{' '}
                      Your private repository invitation is sent to the GitHub username you submitted.
                      Access is for your approved account only and includes 1 month of free updates.
                    </li>
                    <li>
                      <strong className="text-[#FBF4EB]">3. Install locally with your coding agent:</strong>{' '}
                      Make sure Python 3.12+, Node.js 20+, and FFmpeg are installed on your Windows
                      10/11 or macOS computer, then follow the setup guide to run YT Automator on
                      localhost.
                    </li>
                  </>
                )}
              </ol>

              <div className="mt-5">
                <a
                  href={SITE_CONFIG.brand.communityUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-warm-sheen inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F97316] to-[#D94E0B] px-5 text-sm font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/35 transition-all duration-150 hover:from-[#FB8229] hover:to-[#EA580C]"
                >
                  <span>Join Bene Mentorship Community</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Support Contact */}
            <div className="mt-7 flex flex-wrap items-center gap-5 border-t border-[#F5D6B8]/10 pt-6 text-sm text-[#D8C7B7]">
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center gap-2 text-[#FB923C] hover:text-[#FDBA74]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{supportEmail}</span>
              </a>
              {supportWhatsapp && (
                <a
                  href={supportWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#FB923C] hover:text-[#FDBA74]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{SITE_CONFIG.support.whatsappLabel}</span>
                </a>
              )}
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={onReturnHome}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#F5D6B8]/14 bg-[#1E1610] px-5 text-sm font-medium text-[#FBF4EB] hover:bg-[#2A1E16] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to Homepage</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-red-500/30 bg-[#16100C] p-7 shadow-2xl sm:p-10">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-red-500/35 bg-red-500/15 text-red-400">
              <XCircle className="h-6 w-6" aria-hidden="true" />
            </div>

            <h1 className="mt-5 text-2xl font-bold text-[#FBF4EB] sm:text-3xl">
              Payment not confirmed
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#CBB7A4] sm:text-base">
              {result?.error ||
                'We could not verify a completed payment for this reference. No access has been activated.'}
            </p>

            {reference && (
              <p className="mt-4 text-xs text-[#9C8776]">
                Reference checked:{' '}
                <span className="font-mono-tabular text-[#E7D8C9]">{reference}</span>
              </p>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onRetryCheckout}
                className="btn-warm-sheen inline-flex h-11 items-center justify-center rounded-xl bg-[#EA580C] px-6 text-sm font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/30 hover:bg-[#F97316] cursor-pointer"
              >
                Try Checkout Again
              </button>
              <button
                type="button"
                onClick={onReturnHome}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#F5D6B8]/14 bg-[#1E1610] px-5 text-sm font-medium text-[#E7D8C9] hover:bg-[#2A1E16] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Return to Homepage</span>
              </button>
            </div>

            <p className="mt-6 border-t border-[#F5D6B8]/10 pt-5 text-xs text-[#9C8776]">
              If your card or bank was debited, contact{' '}
              <a href={`mailto:${supportEmail}`} className="text-[#FB923C] underline">
                {supportEmail}
              </a>{' '}
              with your reference so we can resolve it promptly.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};
