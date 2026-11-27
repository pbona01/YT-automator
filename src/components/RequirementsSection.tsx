import React from 'react';
import { Check, Info, Plus } from 'lucide-react';
import { SITE_CONFIG } from '@/src/config/siteConfig';

export const RequirementsSection: React.FC = () => {
  const { headline, description, required, optional, highlightedNote } =
    SITE_CONFIG.requirements;

  return (
    <section
      id="requirements"
      className="relative border-t border-[#F5D6B8]/[0.08] bg-[#110C09] py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#FB923C]">System &amp; Setup</p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.015em] text-[#FBF4EB] sm:text-5xl">
            {headline}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#CBB7A4] sm:text-lg">
            {description}
          </p>
        </div>

        {/* Clean Two-Column Checklist */}
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Required Column */}
          <div className="rounded-2xl border border-[#F5D6B8]/12 bg-[#17110D] p-7 sm:p-9 lg:col-span-7">
            <h3 className="text-lg font-bold tracking-[-0.015em] text-[#FBF4EB]">
              Required
            </h3>
            <p className="mt-1.5 text-sm text-[#9C8776]">
              Needed to install and run YT Automator locally on your machine.
            </p>
            <ul className="mt-6 space-y-4">
              {required.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#E7D8C9] sm:text-[15px]"
                >
                  <Check
                    className="mt-1 h-4 w-4 shrink-0 text-[#FB923C]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Optional Column */}
          <div className="rounded-2xl border border-[#F5D6B8]/10 bg-[#140F0C] p-7 sm:p-9 lg:col-span-5">
            <h3 className="text-lg font-bold tracking-[-0.015em] text-[#FBF4EB]">
              Optional, depending on the feature
            </h3>
            <p className="mt-1.5 text-sm text-[#9C8776]">
              Only needed if you use specific AI workflows or custom assets.
            </p>
            <ul className="mt-6 space-y-4">
              {optional.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#CBB7A4] sm:text-[15px]"
                >
                  <Plus
                    className="mt-1 h-4 w-4 shrink-0 text-[#D97706]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Highlighted API Costs Note (clean all-around warm hairline border, zero left bar) */}
        <div className="mt-7 flex items-start gap-3.5 rounded-2xl border border-[#F97316]/35 bg-[#23140B] p-5 sm:items-center sm:p-6">
          <Info
            className="mt-0.5 h-5 w-5 shrink-0 text-[#FB923C] sm:mt-0"
            aria-hidden="true"
          />
          <p className="text-sm font-medium leading-relaxed text-[#FBF4EB] sm:text-[15px]">
            {highlightedNote}
          </p>
        </div>
      </div>
    </section>
  );
};
