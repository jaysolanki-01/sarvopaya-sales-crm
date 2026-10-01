import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'full' | 'mark' | 'horizontal';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

/**
 * Sarvopaya Brand Logo Component
 * Pixel-accurate vector representation matching Asset 8@4x-8.png:
 *
 * Visual Components:
 * 1. Aspect Ratio: 100 x 142 (approx 1 : 1.42)
 * 2. Top-Left Black Wing:
 *    - Flat horizontal base from (0, 71) to (50, 71)
 *    - Left edge goes up from (0, 71) to (0, 36)
 *    - Soft quarter-circle rounding up to top edge around (36, 0)
 *    - Reaches top peak around (100, 0)
 *    - Arcs smoothly down inward following an oval radius into (50, 71)
 * 3. Bottom-Right Black Wing:
 *    - Exact 180° rotation of the top wing!
 *    - Flat horizontal top from (50, 71) to (100, 71)
 *    - Right edge goes down from (100, 71) to (100, 106)
 *    - Soft rounding into bottom base around (64, 142)
 *    - Sweeps left to the bottom sharp apex at (0, 142)
 *    - Arcs back up into the central dividing point at (50, 71)
 * 4. Red Circular Medallion with Centaur/Archer Constellation:
 *    - Sits inside the upper right white bay at cx: 79, cy: 44, r: 14.2
 *    - Crimson red (#E52D2D)
 *    - Intricate white star constellation with celestial archer lines
 */
export const SarvopayaLogo: React.FC<LogoProps> = ({
  className = '',
  variant = 'full',
  size = 'md',
}) => {
  const dimensions = {
    sm: { markW: 22, markH: 31, text: 'text-sm', sub: 'text-[8px]' },
    md: { markW: 30, markH: 42, text: 'text-base', sub: 'text-[9px]' },
    lg: { markW: 40, markH: 56, text: 'text-lg', sub: 'text-[10px]' },
    xl: { markW: 52, markH: 74, text: 'text-xl', sub: 'text-[11px]' },
  }[size];

  // Exact Brand Mark Emblem
  const BrandMark = ({ w, h }: { w: number; h: number }) => (
    <svg
      width={w}
      height={h}
      viewBox="0 0 100 142"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 transition-transform duration-200 group-hover:scale-105"
      aria-label="Sarvopaya Brand Mark"
    >
      {/* 
        Upper Wing:
        Starts at (0, 71) -> Up to (0, 36) -> Arc to (36, 0) -> Peak at (100, 0)
        -> Inner arc down to center (50, 71) -> Close horizontal to (0, 71)
      */}
      <path
        d="M 0 71 
           L 0 38 
           C 0 16 16 0 38 0 
           C 62 0 85 8 100 0 
           C 72 15 50 40 50 71 
           L 0 71 Z"
        fill="#0D0E12"
      />

      {/* 
        Lower Wing (Rotated 180° around (50, 71)):
        Starts at (50, 71) -> Horizontal to (100, 71) -> Down to (100, 104) 
        -> Arc to (62, 142) -> Sweep to (0, 142) -> Inner arc back to (50, 71)
      */}
      <path
        d="M 50 71 
           L 100 71 
           L 100 104 
           C 100 126 84 142 62 142 
           C 38 142 15 134 0 142 
           C 28 127 50 102 50 71 Z"
        fill="#0D0E12"
      />

      {/* Red Circular Medallion */}
      <g>
        <circle cx="79.2" cy="44.2" r="14.2" fill="#E52D2D" />

        {/* 
          Celestial Sagittarius Archer Constellation:
          Exact line segments and vertex nodes from official graphic
        */}
        <g stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.95">
          {/* Head & Torso */}
          <line x1="73.5" y1="36.5" x2="73.5" y2="38.5" />
          <line x1="73.5" y1="38.5" x2="77.8" y2="40" />
          <line x1="77.8" y1="40" x2="79.5" y2="43.8" />

          {/* Horse body / Flank */}
          <line x1="77.8" y1="40" x2="70.5" y2="49.5" />
          <line x1="70.5" y1="49.5" x2="77" y2="51.8" />
          <line x1="77" y1="51.8" x2="79.5" y2="43.8" />

          {/* Legs */}
          <line x1="70.5" y1="49.5" x2="72.8" y2="53.5" />
          <line x1="77" y1="51.8" x2="78" y2="54.5" />

          {/* Bow & Drawn Arrow */}
          <line x1="77.8" y1="40" x2="84.6" y2="41.5" />
          <line x1="84.6" y1="37.5" x2="86.8" y2="42.5" />
          <line x1="86.8" y1="42.5" x2="84.6" y2="47.8" />
          <line x1="84.6" y1="41.5" x2="88.2" y2="43" />
          <line x1="86.8" y1="42.5" x2="85" y2="46.5" />
        </g>

        {/* Constellation Star Vertices */}
        <circle cx="73.5" cy="36.5" r="0.75" fill="#FFFFFF" />
        <circle cx="73.5" cy="38.5" r="0.65" fill="#FFFFFF" />
        <circle cx="77.8" cy="40" r="0.8" fill="#FFFFFF" />
        <circle cx="79.5" cy="43.8" r="0.8" fill="#FFFFFF" />
        <circle cx="70.5" cy="49.5" r="0.8" fill="#FFFFFF" />
        <circle cx="77" cy="51.8" r="0.8" fill="#FFFFFF" />
        <circle cx="72.8" cy="53.5" r="0.7" fill="#FFFFFF" />
        <circle cx="78" cy="54.5" r="0.7" fill="#FFFFFF" />
        <circle cx="84.6" cy="37.5" r="0.8" fill="#FFFFFF" />
        <circle cx="86.8" cy="42.5" r="0.9" fill="#FFFFFF" />
        <circle cx="88.2" cy="43" r="0.75" fill="#FFFFFF" />
        <circle cx="84.6" cy="47.8" r="0.8" fill="#FFFFFF" />
        <circle cx="85" cy="46.5" r="0.65" fill="#FFFFFF" />
      </g>
    </svg>
  );

  // Standalone Mark Only
  if (variant === 'mark') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <BrandMark w={dimensions.markW} h={dimensions.markH} />
      </div>
    );
  }

  // Horizontal Full Lockup
  if (variant === 'horizontal') {
    return (
      <div className={`inline-flex items-center gap-3 select-none ${className}`}>
        <BrandMark w={dimensions.markW} h={dimensions.markH} />
        <div className="flex flex-col justify-center leading-none">
          <span className="font-extrabold text-[#0D0E12] tracking-[0.06em] text-lg font-['Plus_Jakarta_Sans',sans-serif]">
            SARVOPAYA
          </span>
          <span className="text-[9px] uppercase font-bold tracking-[0.22em] text-[#E52D2D] mt-1">
            Sales Operating System
          </span>
        </div>
      </div>
    );
  }

  // Default 'full' variant (Used in Left Sidebar and Navigation)
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <BrandMark w={dimensions.markW} h={dimensions.markH} />

      <div className="flex flex-col justify-center leading-tight">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-black text-[#0D0E12] tracking-[0.05em] font-['Plus_Jakarta_Sans',sans-serif] ${dimensions.text}`}
          >
            SARVOPAYA
          </span>
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span
            className={`uppercase font-bold tracking-[0.2em] text-[#E52D2D] ${dimensions.sub}`}
          >
            Sales OS
          </span>
          <span className="w-1 h-1 rounded-full bg-slate-300" />
          <span className="text-[9px] text-slate-500 font-medium tracking-normal">
            Enterprise
          </span>
        </div>
      </div>
    </div>
  );
};
