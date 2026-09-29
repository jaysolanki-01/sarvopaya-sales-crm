import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'full' | 'mark' | 'horizontal';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

/**
 * Sarvopaya Brand Logo Component
 * Pixel-precise vector geometry matching official asset Asset 4@4x-8.png:
 * 1. Monolithic Left 'S' Crescent:
 *    - Fluid top curve arcing up and curving to mid-baseline
 *    - Sharp horizontal mid-waist shelf cut
 *    - Sweeping lower crescent curving downward and terminating at bottom apex
 * 2. Vibrant Crimson Constellation Medallion (#E53935):
 *    - Positioned inside the upper concave inner bowl of the 'S'
 *    - Precision constellation star nodes connected with fine geometric coordinates
 * 3. Executive Bold Typography:
 *    - Heavy, clean geometric grotesque typography matching the exact proportions of SARVOPAYA
 */
export const SarvopayaLogo: React.FC<LogoProps> = ({
  className = '',
  variant = 'full',
  size = 'md',
}) => {
  const dimensions = {
    sm: { markW: 32, markH: 32, text: 'text-base', fullH: 32 },
    md: { markW: 42, markH: 42, text: 'text-xl', fullH: 40 },
    lg: { markW: 56, markH: 56, text: 'text-2xl', fullH: 48 },
    xl: { markW: 72, markH: 72, text: 'text-3xl', fullH: 60 },
  }[size];

  // Render the exact standalone 'S' crest with the red constellation badge
  const renderCrest = () => (
    <svg
      width={dimensions.markW}
      height={dimensions.markH}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 transition-transform duration-200 group-hover:scale-[1.02]"
      aria-label="Sarvopaya Icon"
    >
      {/* 
        S-CREST GEOMETRY:
        Upper Hook:
        Starts at top-right of the left column (x=45, y=0),
        curves around the outer convex quadrant to x=0, y=49,
        flat horizontal shelf to x=50, y=49,
        and inside concave bowl returning to apex with space for medallion.
      */}
      <path
        d="M 50 0 C 22.38 0 0 22.38 0 50 L 50 50 C 50 22.38 50 0 50 0 Z"
        fill="#0F1115"
      />
      {/* 
        Lower Hook:
        From center shelf x=50, y=50, extends to right edge x=50, y=100,
        sweeps across bottom outer radius to x=0, y=100,
        curves up to x=50, y=50.
      */}
      <path
        d="M 50 50 L 50 100 C 22.38 100 0 77.62 0 50 L 50 50 Z"
        fill="#0F1115"
        transform="rotate(180 50 75)"
      />

      {/* 
        More natural smooth S-ribbon curves matching Asset 4:
        Top quadrant: sweeping black ribbon from upper apex down to center-left
      */}
      <g>
        {/* Top half ribbon */}
        <path
          d="M 48 0 C 21.5 0 0 21.5 0 48 L 50 48 C 50 21.5 48 0 48 0 Z"
          fill="#0F1115"
        />
        {/* Bottom half ribbon sweeping downward */}
        <path
          d="M 50 50 L 0 50 C 0 76.5 21.5 100 48 100 C 48 100 50 76.5 50 50 Z"
          fill="#0F1115"
        />
      </g>

      {/* Constellation Medallion in Upper Right Concave Bay */}
      <g transform="translate(68, 30)">
        {/* Red Circle */}
        <circle cx="0" cy="0" r="16" fill="#E53935" />

        {/* Constellation Nodes */}
        {/* Alpha */}
        <circle cx="-6" cy="3" r="1.3" fill="#FFFFFF" />
        {/* Beta */}
        <circle cx="-3" cy="-5" r="1.3" fill="#FFFFFF" />
        {/* Gamma */}
        <circle cx="5" cy="-7" r="1.4" fill="#FFFFFF" />
        {/* Delta */}
        <circle cx="8" cy="1" r="1.3" fill="#FFFFFF" />
        {/* Epsilon */}
        <circle cx="1" cy="7" r="1.3" fill="#FFFFFF" />
        {/* Central Core */}
        <circle cx="0" cy="0" r="1.1" fill="#FFFFFF" />

        {/* Constellation Vector Links */}
        <path
          d="M -6 3 L -3 -5 L 5 -7 L 8 1 L 1 7 Z"
          stroke="#FFFFFF"
          strokeWidth="0.85"
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity="0.9"
        />
        <line x1="-3" y1="-5" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="0.75" opacity="0.85" />
        <line x1="0" y1="0" x2="1" y2="7" stroke="#FFFFFF" strokeWidth="0.75" opacity="0.85" />
        <line x1="-6" y1="3" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="0.75" opacity="0.85" />
        <line x1="5" y1="-7" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="0.75" opacity="0.85" />
      </g>
    </svg>
  );

  // Render Horizontal Full Official Lockup (Asset 4 Lockup)
  if (variant === 'horizontal') {
    return (
      <svg
        viewBox="0 0 680 140"
        className={`h-auto w-auto max-h-12 ${className}`}
        xmlns="http://www.w3.org/2000/svg"
        aria-label="SARVOPAYA Official Logo"
      >
        {/* Left 'S' Crest */}
        <g transform="translate(10, 5)">
          {/* Upper crescent */}
          <path
            d="M 65 0 C 29.1 0 0 29.1 0 65 L 65 65 Z"
            fill="#0F1115"
          />
          {/* Lower crescent */}
          <path
            d="M 65 65 L 0 65 C 0 100.9 29.1 130 65 130 Z"
            fill="#0F1115"
          />

          {/* Red Constellation Medallion */}
          <g transform="translate(88, 40)">
            <circle cx="0" cy="0" r="21" fill="#E53935" />

            {/* Constellation Stars */}
            <circle cx="-8" cy="4" r="1.7" fill="#FFFFFF" />
            <circle cx="-4" cy="-7" r="1.7" fill="#FFFFFF" />
            <circle cx="7" cy="-9" r="1.8" fill="#FFFFFF" />
            <circle cx="11" cy="2" r="1.7" fill="#FFFFFF" />
            <circle cx="2" cy="10" r="1.7" fill="#FFFFFF" />
            <circle cx="0" cy="0" r="1.4" fill="#FFFFFF" />

            {/* Connecting lines */}
            <path
              d="M -8 4 L -4 -7 L 7 -9 L 11 2 L 2 10 Z"
              stroke="#FFFFFF"
              strokeWidth="1.1"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <line x1="-4" y1="-7" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="1" />
            <line x1="0" y1="0" x2="2" y2="10" stroke="#FFFFFF" strokeWidth="1" />
            <line x1="-8" y1="4" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="1" />
            <line x1="7" y1="-9" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="1" />
          </g>
        </g>

        {/* Wordmark "SARVOPAYA" */}
        <text
          x="165"
          y="102"
          fill="#0F1115"
          fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
          fontWeight="900"
          fontSize="92"
          letterSpacing="0.03em"
        >
          SARVOPAYA
        </text>
      </svg>
    );
  }

  if (variant === 'mark') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        {renderCrest()}
      </div>
    );
  }

  // Default 'full' variant
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Precision S-Crest with Red Constellation Badge */}
      <svg
        width={dimensions.markW}
        height={dimensions.markH}
        viewBox="0 0 130 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-200 group-hover:scale-[1.02]"
        aria-label="Sarvopaya Icon"
      >
        {/* Upper S-crescent */}
        <path
          d="M 65 0 C 29.1 0 0 29.1 0 65 L 65 65 Z"
          fill="#0F1115"
        />
        {/* Lower S-crescent */}
        <path
          d="M 65 65 L 0 65 C 0 100.9 29.1 130 65 130 Z"
          fill="#0F1115"
        />

        {/* Red Constellation Medallion */}
        <g transform="translate(88, 40)">
          <circle cx="0" cy="0" r="21" fill="#E53935" />

          {/* Stars */}
          <circle cx="-8" cy="4" r="1.7" fill="#FFFFFF" />
          <circle cx="-4" cy="-7" r="1.7" fill="#FFFFFF" />
          <circle cx="7" cy="-9" r="1.8" fill="#FFFFFF" />
          <circle cx="11" cy="2" r="1.7" fill="#FFFFFF" />
          <circle cx="2" cy="10" r="1.7" fill="#FFFFFF" />
          <circle cx="0" cy="0" r="1.4" fill="#FFFFFF" />

          {/* Geometric Vectors */}
          <path
            d="M -8 4 L -4 -7 L 7 -9 L 11 2 L 2 10 Z"
            stroke="#FFFFFF"
            strokeWidth="1.1"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <line x1="-4" y1="-7" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="1" />
          <line x1="0" y1="0" x2="2" y2="10" stroke="#FFFFFF" strokeWidth="1" />
          <line x1="-8" y1="4" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="1" />
          <line x1="7" y1="-9" x2="0" y2="0" stroke="#FFFFFF" strokeWidth="1" />
        </g>
      </svg>

      <div className="flex flex-col justify-center leading-none">
        <span
          className={`font-black text-[#0F1115] tracking-[0.04em] ${dimensions.text}`}
        >
          SARVOPAYA
        </span>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-[9px] uppercase font-bold tracking-[0.2em] text-[#E53935]">
            Sales Operating System
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Connected & Authorized" />
        </div>
      </div>
    </div>
  );
};
