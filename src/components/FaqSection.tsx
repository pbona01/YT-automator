import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PixelFox } from '@/src/components/PixelFox';
import { SITE_CONFIG } from '@/src/config/siteConfig';
import { cn } from '@/src/lib/utils';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(SITE_CONFIG.faqs[0]?.id || null);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="relative border-t border-[#F5D6B8]/[0.08] bg-[#090706] py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-[860px] px-5 sm:px-8">
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2.5">
            <PixelFox size={24} />
            <p className="text-sm font-medium text-[#FB923C]">Questions &amp; Answers</p>
          </div>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
            Frequently asked questions
          </h2>
          <p className="mt-4 max-w-xl text-base text-[#CBB7A4]">
            Direct answers on local installation, Visual Storyboard, Gemini keys, updates, and
            access rules.
          </p>
        </div>

        <div className="mt-14 divide-y divide-[#F5D6B8]/10 border-y border-[#F5D6B8]/10">
          {SITE_CONFIG.faqs.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex min-h-12 w-full items-center justify-between gap-6 rounded-md py-4 text-left text-[15px] font-semibold text-[#FBF4EB] transition-colors hover:text-[#FDBA74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] sm:py-5 sm:text-base cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 shrink-0 text-[#B8A392] transition-transform duration-200',
                      isOpen && 'rotate-180 text-[#FB923C]'
                    )}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    className="pb-6 pr-8 text-sm leading-relaxed text-[#CBB7A4] sm:text-[15px]"
                  >
                    {item.answer}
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
