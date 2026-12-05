import React, { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PixelFox } from '@/src/components/PixelFox';
import { SITE_CONFIG, type CheckoutPlanId } from '@/src/config/siteConfig';

interface SiteHeaderProps {
  onOpenCheckout: (plan?: CheckoutPlanId) => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ onOpenCheckout }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (mobileMenuOpen) {
      wasOpenRef.current = true;
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          setMobileMenuOpen(false);
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
    return undefined;
  }, [mobileMenuOpen]);

  const resolveHref = (hash: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      return `/${hash}`;
    }
    return hash;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#3A271D] bg-[#0B0807]/95">
      <div className="mx-auto flex h-[60px] w-full max-w-[1200px] items-center justify-between gap-4 px-4 md:h-[64px] md:px-6 lg:h-[68px] lg:px-8 xl:h-[72px]">
        {/* Left: Pixel Fox (28px desktop / 24px phone) + 16px/700 wordmark */}
        <a
          href={resolveHref('#top')}
          onClick={() => setMobileMenuOpen(false)}
          aria-label="YT Automator home"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-[10px] pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807]"
        >
          <span className="inline-flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[7px] border border-[#3A271D] bg-[#17100C]">
            <PixelFox size={22} label="YT Automator pixel fox icon" />
          </span>
          <span className="font-display text-[16px] leading-none font-bold tracking-[-0.02em] text-[#F8EFE5]">
            {SITE_CONFIG.brand.name}
          </span>
        </a>

        {/* Center: 4 compact desktop links (14px, 24px gaps) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 md:flex"
        >
          {SITE_CONFIG.navigation.map((item) => (
            <a
              key={item.href}
              href={resolveHref(item.href)}
              className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-[8px] px-1 text-[14px] font-medium text-[#B9A99B] transition-colors duration-[160ms] hover:text-[#F8EFE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Existing Get Access button (desktop) / 44x44px menu toggle (<768px) */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => onOpenCheckout('pc')}
            className="hidden min-h-[44px] items-center justify-center whitespace-nowrap rounded-[12px] bg-[#FF780A] px-4 text-[14px] font-bold text-[#150A05] transition-colors duration-[160ms] hover:bg-[#FF963B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] md:inline-flex cursor-pointer"
          >
            Get Access
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[12px] border border-[#3A271D] bg-[#17100C] text-[#F8EFE5] transition-colors duration-[160ms] hover:border-[#6A4A37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Full-width mobile menu below header: 16px side pad, 48px min rows, hairline separators, Get Access at bottom */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#3A271D] bg-[#0B0807] px-4 pb-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="divide-y divide-[#3A271D]">
            {SITE_CONFIG.navigation.map((item) => (
              <a
                key={item.href}
                href={resolveHref(item.href)}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center text-[15px] font-medium text-[#F8EFE5] transition-colors duration-[160ms] hover:text-[#FF963B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-inset"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="border-t border-[#3A271D] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCheckout('pc');
              }}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-[#FF780A] px-5 text-[15px] font-bold text-[#150A05] transition-colors duration-[160ms] hover:bg-[#FF963B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#0B0807] cursor-pointer"
            >
              Get Access
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
