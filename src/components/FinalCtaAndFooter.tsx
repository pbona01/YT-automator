import React from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { PixelFox } from '@/src/components/PixelFox';
import { SITE_CONFIG } from '@/src/config/siteConfig';

interface FinalCtaAndFooterProps {
  onNavigate: (url: string) => void;
  supportEmail: string;
  supportWhatsapp: string;
}

const POLICY_LINKS = [
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Refund Policy', href: '/refunds' },
  { label: 'Support', href: '/support' },
] as const;

export const FinalCtaAndFooter: React.FC<FinalCtaAndFooterProps> = ({
  onNavigate,
  supportEmail,
  supportWhatsapp,
}) => {
  const { brand } = SITE_CONFIG;
  const resolvedEmail = supportEmail || SITE_CONFIG.support.email;
  const resolvedWhatsapp = supportWhatsapp || SITE_CONFIG.support.whatsappUrl;

  return (
    <footer className="border-t border-[#3A271D] bg-[#0B0807] py-[32px] md:py-[48px]">
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          {/* Brand + Tagline */}
          <div className="max-w-[440px]">
            <a
              href="#top"
              aria-label="YT Automator back to top"
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[10px] pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807]"
            >
              <span className="inline-flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[7px] border border-[#3A271D] bg-[#17100C]">
                <PixelFox size={22} label="YT Automator pixel fox icon" />
              </span>
              <span className="font-display text-[16px] font-bold tracking-[-0.02em] text-[#F8EFE5]">
                {brand.name}
              </span>
            </a>
            <p className="mt-2 text-[14px] leading-[21px] text-[#B9A99B]">{brand.footerTagline}</p>
            <p className="mt-1.5 text-[13px] text-[#B9A99B]">
              Sold through{' '}
              <span className="font-semibold text-[#F8EFE5]">{brand.community}</span>.
            </p>
          </div>

          {/* Support & Policy Links (>=44px tap areas) */}
          <div className="flex flex-col gap-3 md:items-end">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <a
                href={`mailto:${resolvedEmail}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-1 text-[14px] font-medium text-[#F8EFE5] transition-colors duration-[160ms] hover:text-[#FF963B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807]"
              >
                <Mail className="h-4 w-4 text-[#FF780A]" aria-hidden="true" />
                <span>{resolvedEmail}</span>
              </a>

              {resolvedWhatsapp && (
                <a
                  href={resolvedWhatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] px-1 text-[14px] font-medium text-[#F8EFE5] transition-colors duration-[160ms] hover:text-[#FF963B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807]"
                >
                  <MessageCircle className="h-4 w-4 text-[#FF780A]" aria-hidden="true" />
                  <span>WhatsApp Support</span>
                </a>
              )}
            </div>

            <nav aria-label="Policy and legal links" className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {POLICY_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.href);
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-[8px] px-1 text-[13px] font-medium text-[#B9A99B] transition-colors duration-[160ms] hover:text-[#F8EFE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 border-t border-[#3A271D] pt-5 text-[12px] leading-[18px] text-[#B9A99B]">
          <p>{brand.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
};
