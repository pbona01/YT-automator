import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/siteConfig';

export const IncludedSection: React.FC = () => {
  const { eyebrow, headline, description, items } = SITE_CONFIG.included;

  return (
    <section className="relative border-t border-[#F5D6B8]/[0.08] bg-[#090706] py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#FB923C]">{eyebrow}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
              {headline}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#CBB7A4] sm:text-lg">
              {description}
            </p>
          </div>

          <div className="rounded-2xl border border-[#F5D6B8]/12 bg-[#16100C] p-7 sm:p-10 lg:col-span-7">
            <ul className="divide-y divide-[#F5D6B8]/[0.08]">
              {items.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3.5 py-4 text-sm leading-relaxed text-[#FBF4EB] first:pt-0 last:pb-0 sm:text-[15px]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#FB923C]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
