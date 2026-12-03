import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Laptop,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { PixelFox } from '@/src/components/PixelFox';
import { SITE_CONFIG, formatNaira, type CheckoutPlanId } from '@/src/config/siteConfig';
import { captureUtmParams, trackInitiateCheckout } from '@/src/lib/analytics';

interface CheckoutModalProps {
  open: boolean;
  initialPlan?: CheckoutPlanId;
  onClose: () => void;
  onNavigateToSuccess: (reference: string) => void;
}

interface SandboxPreviewState {
  reference: string;
  customerEmail: string;
  amountNgn: number;
  planLabel: string;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  initialPlan = 'pc',
  onClose,
  onNavigateToSuccess,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<CheckoutPlanId>(initialPlan);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [confirmComputer, setConfirmComputer] = useState(false);
  const [confirmAgent, setConfirmAgent] = useState(false);
  const [confirmApiSeparate, setConfirmApiSeparate] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sandboxState, setSandboxState] = useState<SandboxPreviewState | null>(null);
  const [sandboxProcessing, setSandboxProcessing] = useState<'success' | 'failed' | null>(null);

  const activePlan = SITE_CONFIG.pricing.plans[selectedPlan];
  const pcPlan = SITE_CONFIG.pricing.plans.pc;
  const mobilePlan = SITE_CONFIG.pricing.plans.mobile;
  const regularPriceFormatted = formatNaira(activePlan.regularPriceNgn);
  const priceFormatted = formatNaira(activePlan.priceNgn);

  useEffect(() => {
    if (open) {
      setSelectedPlan(initialPlan);
      setFieldErrors({});
      setFormError(null);
    }
  }, [open, initialPlan]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !sandboxProcessing) {
        onClose();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, submitting, sandboxProcessing, onClose]);

  if (!open) return null;

  const validateClientSide = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    const digits = whatsapp.replace(/[^\d]/g, '');
    if (digits.length < 7 || digits.length > 16) {
      errors.whatsapp = 'Enter a valid WhatsApp number (include country code).';
    }
    const cleanedGh = githubUsername.trim().replace(/^@+/, '');
    if (selectedPlan === 'pc') {
      if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(cleanedGh)) {
        errors.githubUsername = 'Enter a valid GitHub username (e.g. janedoe).';
      }
      if (!confirmComputer) {
        errors.confirmComputer = 'Please confirm you have a Windows 10/11 or macOS computer.';
      }
      if (!confirmAgent) {
        errors.confirmAgent =
          'Please confirm you understand a capable coding agent is needed for installation/help.';
      }
    } else {
      if (!confirmComputer) {
        errors.confirmComputer =
          'Please confirm you are purchasing the Mobile Edition for phone use.';
      }
    }
    if (!confirmApiSeparate) {
      errors.confirmApiSeparate =
        'Please confirm you understand optional AI API costs (such as Gemini) are separate.';
    }
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const clientErrors = validateClientSide();
    setFieldErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    trackInitiateCheckout(activePlan.priceNgn);

    try {
      const response = await fetch('/api/payment/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: selectedPlan,
          fullName: fullName.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          githubUsername:
            selectedPlan === 'pc' ? githubUsername.trim().replace(/^@+/, '') : '',
          confirmComputer,
          confirmAgent: selectedPlan === 'pc' ? confirmAgent : true,
          confirmApiSeparate,
          utm: captureUtmParams(),
        }),
      });

      const rawText = await response.text();
      let data: {
        ok?: boolean;
        mode?: 'paystack' | 'sandbox_preview';
        authorizationUrl?: string;
        reference?: string;
        amountNgn?: number;
        plan?: CheckoutPlanId;
        customerEmail?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      } = {};

      try {
        data = rawText ? (JSON.parse(rawText) as typeof data) : {};
      } catch {
        setFormError(
          `Checkout server returned an unexpected response (HTTP ${response.status}). Ensure your deployment includes the /api routes and PAYSTACK_SECRET_KEY.`
        );
        return;
      }

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(data.error || 'Unable to start checkout. Please try again.');
        return;
      }

      if (data.mode === 'paystack' && data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
        return;
      }

      if (data.mode === 'sandbox_preview' && data.reference) {
        setSandboxState({
          reference: data.reference,
          customerEmail: data.customerEmail || email.trim(),
          amountNgn: data.amountNgn || activePlan.priceNgn,
          planLabel: activePlan.label,
        });
      }
    } catch {
      setFormError('Network error starting Paystack checkout. Please check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSandboxOutcome = async (outcome: 'success' | 'failed') => {
    if (!sandboxState) return;
    setSandboxProcessing(outcome);
    setFormError(null);

    try {
      const res = await fetch('/api/payment/sandbox-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: sandboxState.reference,
          outcome,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; reference?: string; error?: string };
      if (!res.ok || !json.ok) {
        setFormError(json.error || 'Could not process test checkout state.');
        return;
      }

      const ref = sandboxState.reference;
      setSandboxState(null);
      onClose();
      onNavigateToSuccess(ref);
    } catch {
      setFormError('Network error completing test checkout.');
    } finally {
      setSandboxProcessing(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-3 backdrop-blur-md sm:p-6"
      onClick={() => {
        if (!submitting && !sandboxProcessing) onClose();
      }}
    >
      <div
        className="relative my-auto max-h-[92dvh] w-full max-w-[540px] overflow-y-auto rounded-2xl border border-[#F5D6B8]/14 bg-[#16100C] p-5 shadow-[0_28px_100px_rgba(0,0,0,0.9)] sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#F5D6B8]/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#F97316]/30 bg-[#1F150E]">
              <PixelFox size={22} animated={submitting || Boolean(sandboxProcessing)} />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#FB923C]">
                {selectedPlan === 'pc'
                  ? `${SITE_CONFIG.brand.community} · PC Giveaway (${SITE_CONFIG.pricing.claimedLaunchSlots}/${SITE_CONFIG.pricing.totalLaunchSlots} Slots Taken)`
                  : `${SITE_CONFIG.brand.community} · Mobile Edition (Slashed from ${formatNaira(mobilePlan.regularPriceNgn)})`}
              </p>
              <h2 id="checkout-modal-title" className="mt-0.5 text-xl font-bold text-[#FBF4EB]">
                {sandboxState ? 'Paystack Test Preview' : 'Get YT Automator'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting || Boolean(sandboxProcessing)}
            aria-label="Close checkout modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5D6B8]/14 bg-[#1E1610] text-[#D8C7B7] hover:bg-[#2A1E16] hover:text-[#FBF4EB] disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Paystack Test Preview when PAYSTACK_SECRET_KEY is not set */}
        {sandboxState ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-xl border border-[#F97316]/30 bg-[#23140B] p-4 text-sm text-[#E7D8C9]">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#FB923C]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#FBF4EB]">
                    Paystack API key not configured yet — Test Preview active
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#CBB7A4]">
                    When{' '}
                    <code className="font-mono-tabular text-[#FDBA74]">PAYSTACK_SECRET_KEY</code>{' '}
                    is added to your environment, this redirects directly to Paystack&apos;s hosted
                    checkout. Use the buttons below to verify both outcomes.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 border-y border-[#F5D6B8]/10 py-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#9C8776]">Reference</span>
                <span className="font-mono-tabular text-xs font-medium text-[#FDBA74]">
                  {sandboxState.reference}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9C8776]">Edition</span>
                <span className="font-medium text-[#FBF4EB]">{sandboxState.planLabel}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9C8776]">Edition</span>
                <span className="font-medium text-[#FBF4EB]">{sandboxState.planLabel}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9C8776]">Customer Email</span>
                <span className="text-[#FBF4EB]">{sandboxState.customerEmail}</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#F5D6B8]/10 pt-2.5">
                <span className="font-medium text-[#FBF4EB]">One-Time Payment</span>
                <span className="font-mono-tabular font-bold text-[#FBF4EB]">
                  {formatNaira(sandboxState.amountNgn)}
                </span>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-500/35 bg-red-950/35 p-3 text-xs text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={Boolean(sandboxProcessing)}
                onClick={() => handleSandboxOutcome('success')}
                className="btn-warm-sheen inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-5 text-sm font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/30 hover:bg-[#F97316] disabled:opacity-60 cursor-pointer"
              >
                {sandboxProcessing === 'success' ? (
                  <PixelFox size={18} animated />
                ) : (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Simulate Successful Paystack Payment</span>
              </button>

              <button
                type="button"
                disabled={Boolean(sandboxProcessing)}
                onClick={() => handleSandboxOutcome('failed')}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#F5D6B8]/14 bg-[#1E1610] px-5 text-sm font-medium text-[#E7D8C9] hover:bg-[#2A1E16] disabled:opacity-60 cursor-pointer"
              >
                {sandboxProcessing === 'failed' && <PixelFox size={18} animated />}
                <span>Simulate Failed / Cancelled Payment</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {/* Step 1: Select PC or Mobile Edition */}
            <fieldset>
              <legend className="block text-xs font-semibold text-[#D8C7B7]">
                Select your device edition
              </legend>
              <div
                role="radiogroup"
                aria-label="Choose PC or Mobile edition"
                className="mt-2 grid grid-cols-2 gap-2.5"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedPlan === 'pc'}
                  onClick={() => {
                    setSelectedPlan('pc');
                    setFieldErrors({});
                    setFormError(null);
                  }}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
                    selectedPlan === 'pc'
                      ? 'border-[#F97316] bg-[#24150C] ring-1 ring-[#F97316]/40'
                      : 'border-[#F5D6B8]/12 bg-[#0E0A08] hover:border-[#F5D6B8]/25'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FBF4EB] sm:text-sm">
                    <Laptop className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
                    <span>PC Edition</span>
                  </span>
                  <span className="mt-1 font-mono-tabular inline-flex items-baseline gap-1.5">
                    <span className="text-[11px] text-[#8E7968] line-through decoration-[#F97316]/75">
                      {formatNaira(pcPlan.regularPriceNgn)}
                    </span>
                    <span className="text-sm font-bold text-[#FDBA74]">
                      {formatNaira(pcPlan.priceNgn)}
                    </span>
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#9C8776]">Windows / Mac</span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={selectedPlan === 'mobile'}
                  onClick={() => {
                    setSelectedPlan('mobile');
                    setFieldErrors({});
                    setFormError(null);
                  }}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] ${
                    selectedPlan === 'mobile'
                      ? 'border-[#F97316] bg-[#24150C] ring-1 ring-[#F97316]/40'
                      : 'border-[#F5D6B8]/12 bg-[#0E0A08] hover:border-[#F5D6B8]/25'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FBF4EB] sm:text-sm">
                    <Smartphone className="h-4 w-4 text-[#FB923C]" aria-hidden="true" />
                    <span>Mobile Edition</span>
                  </span>
                  <span className="mt-1 font-mono-tabular inline-flex items-baseline gap-1.5">
                    <span className="text-[11px] text-[#8E7968] line-through decoration-[#F97316]/75">
                      {formatNaira(mobilePlan.regularPriceNgn)}
                    </span>
                    <span className="text-sm font-bold text-[#FDBA74]">
                      {formatNaira(mobilePlan.priceNgn)}
                    </span>
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#9C8776]">Android / iPhone</span>
                </button>
              </div>
            </fieldset>

            {/* Customer Fields */}
            <div>
              <label htmlFor="checkout-full-name" className="block text-xs font-medium text-[#D8C7B7]">
                Full name
              </label>
              <input
                id="checkout-full-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
                }}
                placeholder="e.g. Tunde Adebayo"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#F5D6B8]/14 bg-[#0D0907] px-3.5 text-base text-[#FBF4EB] placeholder:text-[#7D6A5C] focus:border-[#F97316]/80 focus:outline-none focus:ring-2 focus:ring-[#F97316]/25 sm:text-sm"
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.fullName}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-email" className="block text-xs font-medium text-[#D8C7B7]">
                  Email address
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                  }}
                  placeholder="you@example.com"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#F5D6B8]/14 bg-[#0D0907] px-3.5 text-base text-[#FBF4EB] placeholder:text-[#7D6A5C] focus:border-[#F97316]/80 focus:outline-none focus:ring-2 focus:ring-[#F97316]/25 sm:text-sm"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-whatsapp" className="block text-xs font-medium text-[#D8C7B7]">
                  WhatsApp number
                </label>
                <input
                  id="checkout-whatsapp"
                  type="tel"
                  autoComplete="tel"
                  value={whatsapp}
                  onChange={(e) => {
                    setWhatsapp(e.target.value);
                    if (fieldErrors.whatsapp) setFieldErrors((p) => ({ ...p, whatsapp: '' }));
                  }}
                  placeholder="+234 801 234 5678"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#F5D6B8]/14 bg-[#0D0907] px-3.5 text-base text-[#FBF4EB] placeholder:text-[#7D6A5C] focus:border-[#F97316]/80 focus:outline-none focus:ring-2 focus:ring-[#F97316]/25 sm:text-sm"
                />
                {fieldErrors.whatsapp && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.whatsapp}</p>
                )}
              </div>
            </div>

            {selectedPlan === 'pc' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="checkout-github" className="block text-xs font-medium text-[#D8C7B7]">
                    GitHub username (for private repository access)
                  </label>
                  <a
                    href="https://github.com/signup"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#FB923C] hover:text-[#FDBA74]"
                  >
                    <span>Create free GitHub</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
                <input
                  id="checkout-github"
                  type="text"
                  autoComplete="username"
                  value={githubUsername}
                  onChange={(e) => {
                    setGithubUsername(e.target.value);
                    if (fieldErrors.githubUsername) {
                      setFieldErrors((p) => ({ ...p, githubUsername: '' }));
                    }
                  }}
                  placeholder="your-github-username"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#F5D6B8]/14 bg-[#0D0907] px-3.5 text-base text-[#FBF4EB] placeholder:text-[#7D6A5C] focus:border-[#F97316]/80 focus:outline-none focus:ring-2 focus:ring-[#F97316]/25 sm:text-sm"
                />
                {fieldErrors.githubUsername && (
                  <p className="mt-1 text-xs text-red-400">{fieldErrors.githubUsername}</p>
                )}
              </div>
            )}

            {/* Order Summary */}
            <div className="border-y border-[#F5D6B8]/10 py-4">
              <p className="text-xs font-semibold text-[#9C8776]">Order Summary</p>
              <div className="mt-2.5 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-2 text-[#D8C7B7]">
                  <span>
                    YT Automator ({activePlan.label}) · 1 mo free updates &amp; community
                  </span>
                  <span className="font-mono-tabular shrink-0 font-medium text-[#FBF4EB]">
                    {priceFormatted}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-[#F5D6B8]/10 pt-2.5 font-semibold text-[#FBF4EB]">
                  <span>{selectedPlan === 'pc' ? 'Giveaway one-time payment' : 'Slashed one-time payment'}</span>
                  <span className="font-mono-tabular inline-flex items-baseline gap-2">
                    <span className="text-xs font-normal text-[#8E7968] line-through decoration-[#F97316]/75">
                      {regularPriceFormatted}
                    </span>
                    <span className="text-base text-[#FDBA74]">{priceFormatted}</span>
                  </span>
                </div>
                <p className="pt-1 text-xs leading-relaxed text-[#9C8776]">
                  Optional ₦5,000/month after the first month for new updates &amp; private
                  community. No compulsory monthly payment.
                </p>
              </div>
            </div>

            {/* Required Confirmation Checkboxes */}
            <div className="space-y-2.5 pt-1">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#D8C7B7]">
                <input
                  type="checkbox"
                  checked={confirmComputer}
                  onChange={(e) => {
                    setConfirmComputer(e.target.checked);
                    if (fieldErrors.confirmComputer) {
                      setFieldErrors((p) => ({ ...p, confirmComputer: '' }));
                    }
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#F5D6B8]/25 bg-[#0D0907] accent-[#EA580C]"
                />
                <span>
                  {selectedPlan === 'pc'
                    ? 'I have a Windows 10/11 or macOS computer (YT Automator PC Edition runs locally through localhost).'
                    : 'I am selecting the Mobile Edition to create directly on my smartphone (Android / iPhone).'}
                </span>
              </label>
              {fieldErrors.confirmComputer && (
                <p className="pl-6 text-xs text-red-400">{fieldErrors.confirmComputer}</p>
              )}

              {selectedPlan === 'pc' && (
                <>
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#D8C7B7]">
                    <input
                      type="checkbox"
                      checked={confirmAgent}
                      onChange={(e) => {
                        setConfirmAgent(e.target.checked);
                        if (fieldErrors.confirmAgent) {
                          setFieldErrors((p) => ({ ...p, confirmAgent: '' }));
                        }
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#F5D6B8]/25 bg-[#0D0907] accent-[#EA580C]"
                    />
                    <span>
                      I understand a capable coding agent (Codex, Claude Code, Cursor, or another
                      suitable agent) is needed for installation and help.
                    </span>
                  </label>
                  {fieldErrors.confirmAgent && (
                    <p className="pl-6 text-xs text-red-400">{fieldErrors.confirmAgent}</p>
                  )}
                </>
              )}

              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#D8C7B7]">
                <input
                  type="checkbox"
                  checked={confirmApiSeparate}
                  onChange={(e) => {
                    setConfirmApiSeparate(e.target.checked);
                    if (fieldErrors.confirmApiSeparate) {
                      setFieldErrors((p) => ({ ...p, confirmApiSeparate: '' }));
                    }
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#F5D6B8]/25 bg-[#0D0907] accent-[#EA580C]"
                />
                <span>
                  I understand API costs are separate and optional AI services (such as Gemini) use
                  my own accounts and keys.
                </span>
              </label>
              {fieldErrors.confirmApiSeparate && (
                <p className="pl-6 text-xs text-red-400">{fieldErrors.confirmApiSeparate}</p>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-500/35 bg-red-950/35 p-3 text-xs text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            {/* Pay Button */}
            <button
              type="submit"
              disabled={submitting}
              className="btn-warm-sheen inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F97316] to-[#D94E0B] px-6 text-[15px] font-semibold text-[#FFF9F4] ring-1 ring-[#FDBA74]/35 transition-all duration-150 hover:from-[#FB8229] hover:to-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <PixelFox size={20} animated />
                  <span>Preparing Secure Checkout...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Pay {priceFormatted} ({activePlan.label})
                  </span>
                </>
              )}
            </button>

            <p className="text-center text-xs text-[#9C8776]">
              {selectedPlan === 'pc'
                ? 'Redirects to Paystack’s hosted checkout. Single-account GitHub access only.'
                : 'Redirects to Paystack’s hosted checkout. Mobile onboarding details sent after confirmation.'}
            </p>
          </form>
        )}
      </div>
    </div>
  );
};
