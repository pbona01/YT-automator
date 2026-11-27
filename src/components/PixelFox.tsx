import React from 'react';
import { cn } from '@/src/lib/utils';

interface PixelFoxProps {
  size?: number;
  animated?: boolean;
  className?: string;
  label?: string;
}

/**
 * Friendly brown-orange pixel fox mascot rendered on a crisp 16x16 pixel grid.
 * Uses deep espresso eyes/outline, warm brown shading, burnt & bright orange fur,
 * and soft cream cheeks and ear tufts.
 */
export const PixelFox: React.FC<PixelFoxProps> = ({
  size = 28,
  animated = false,
  className,
  label,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(animated && 'animate-fox-hop', className)}
    >
      {/* Ears — outer dark brown tips */}
      <rect x="2" y="1" width="2" height="1" fill="#7C2D12" />
      <rect x="12" y="1" width="2" height="1" fill="#7C2D12" />
      <rect x="2" y="2" width="1" height="2" fill="#9A3412" />
      <rect x="13" y="2" width="1" height="2" fill="#9A3412" />
      {/* Inner cream ear tufts */}
      <rect x="3" y="2" width="1" height="2" fill="#FBF4EB" />
      <rect x="12" y="2" width="1" height="2" fill="#FBF4EB" />
      {/* Ear base burnt orange */}
      <rect x="4" y="3" width="1" height="2" fill="#EA580C" />
      <rect x="11" y="3" width="1" height="2" fill="#EA580C" />

      {/* Forehead & Crown — bright & burnt orange */}
      <rect x="3" y="4" width="10" height="2" fill="#EA580C" />
      <rect x="5" y="4" width="6" height="2" fill="#F97316" />
      <rect x="2" y="5" width="12" height="4" fill="#F97316" />
      {/* Subtle warm brown cheek shading */}
      <rect x="2" y="6" width="1" height="3" fill="#B45309" />
      <rect x="13" y="6" width="1" height="3" fill="#B45309" />
      <rect x="4" y="5" width="8" height="1" fill="#FB923C" />

      {/* Friendly Eyes */}
      <rect x="4" y="7" width="2" height="2" fill="#180E09" />
      <rect x="10" y="7" width="2" height="2" fill="#180E09" />
      {/* Warm eye highlights */}
      <rect x="4" y="7" width="1" height="1" fill="#FBF4EB" />
      <rect x="10" y="7" width="1" height="1" fill="#FBF4EB" />

      {/* Soft Cream Cheeks & Snout */}
      <rect x="2" y="9" width="3" height="2" fill="#FBF4EB" />
      <rect x="11" y="9" width="3" height="2" fill="#FBF4EB" />
      <rect x="5" y="9" width="6" height="3" fill="#FDE6CC" />
      <rect x="6" y="10" width="4" height="2" fill="#FBF4EB" />

      {/* Nose & friendly expression */}
      <rect x="7" y="9" width="2" height="1" fill="#180E09" />
      <rect x="7" y="11" width="2" height="1" fill="#9A3412" />

      {/* Warm chestnut scarf/chest & little fluffy tail peek */}
      <rect x="4" y="12" width="8" height="2" fill="#C2410C" />
      <rect x="6" y="12" width="4" height="2" fill="#FBF4EB" />
      <rect x="5" y="14" width="6" height="1" fill="#7C2D12" />
      {/* Tiny pixel tail accent at bottom right */}
      <rect x="12" y="12" width="2" height="2" fill="#EA580C" />
      <rect x="13" y="11" width="2" height="2" fill="#FBF4EB" />
    </svg>
  );
};
