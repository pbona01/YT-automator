import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/siteConfig';
import { cn } from '@/src/lib/utils';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(SITE_CONFIG.faqs[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="relative scroll-mt-[76px] border-t border-[#3A271D] bg-[#0B0807] py-[48px] md:scroll-mt-[80px] md:py-[64px] lg:scroll-mt-[84px] lg:py-[72px] xl:scroll-mt-[88px] xl:py-[88px]"
    >
      <div className="mx-auto w-full max-w-[840px] px-4 md:px-6 lg:px-8">
        <div>
          <p className="text-[11px] leading-[16px] font-bold tracking-[0.14em] text-[#FF780A] uppercase md:text-[12px]">
            FAQ
          </p>
          <h2 className="mt-[10px] text-[30px] leading-[34px] font-extrabold tracking-[-0.03em] text-[#F8EFE5] md:text-[36px] md:leading-[41px] lg:text-[40px] lg:leading-[45px] xl:text-[44px] xl:leading-[49px]">
            Frequently asked questions
          </h2>
          <p className="mt-[12px] text-[15px] leading-[23px] text-[#B9A99B] md:text-[16px] md:leading-[25px]">
            Straight answers on PC setup, Mobile via Antigravity, optional updates, and third-party
            AI usage.
          </p>
        </div>

        {/* 1px separators, 16-20px row padding, >=48px tap area, visible expanded state */}
        <div className="mt-8 divide-y divide-[#3A271D] border-y border-[#3A271D]">
          {SITE_CONFIG.faqs.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div
                key={item.id}
                className={cn(
                  'transition-colors duration-[160ms]',
                  isOpen && 'bg-[#17100C]/65'
                )}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-[48px] w-full items-center justify-between gap-4 px-2 py-[16px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFAA62] focus-visible:ring-inset md:px-3 md:py-[20px] cursor-pointer"
                  >
                    <span
                      className={cn(
                        'text-[16px] leading-[22px] font-bold transition-colors duration-[160ms] md:text-[17px]',
                        isOpen ? 'text-[#FF963B]' : 'text-[#F8EFE5]'
                      )}
                    >
                      {item.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-5 w-5 shrink-0 transition-transform duration-[160ms]',
                        isOpen ? 'rotate-180 text-[#FF780A]' : 'text-[#B9A99B]'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-2 pb-[18px] md:px-3 md:pb-[20px]"
                  >
                    <p className="text-[15px] leading-[23px] text-[#B9A99B]">{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
