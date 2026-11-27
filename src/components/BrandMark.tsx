import React from 'react';
import { PixelFox } from '@/src/components/PixelFox';
import { cn } from '@/src/lib/utils';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className }) => {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0', className)}>
      <span
        className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F97316]/30 bg-[#1B120C] shadow-[inset_0_1px_0_rgba(255,232,210,0.14)]"
        aria-hidden="true"
      >
        <PixelFox size={22} />
      </span>
      <span className="font-display text-[17px] font-bold tracking-[-0.025em] text-[#FBF4EB]">
        YT Automator
      </span>
    </span>
  );
};
