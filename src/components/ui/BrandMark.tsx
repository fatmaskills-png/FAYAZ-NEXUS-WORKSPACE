import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
  inverted?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false, inverted = true }) => {
  return (
    <div className="flex items-center gap-3 select-none">
      <svg
        width={compact ? 30 : 32}
        height={compact ? 30 : 32}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="8"
          fill={inverted ? 'rgba(255,255,255,0.06)' : 'var(--brand-primary)'}
          stroke="var(--brand-accent)"
          strokeWidth="1.25"
        />
        <path
          d="M11 26V10H24.5"
          stroke={inverted ? '#FFFFFF' : '#FFFFFF'}
          strokeWidth="2.4"
          strokeLinecap="square"
        />
        <path
          d="M11 18H21"
          stroke="var(--brand-accent)"
          strokeWidth="2.2"
          strokeLinecap="square"
        />
        <path
          d="M19.5 26L25 18L25 26"
          stroke="var(--brand-accent)"
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
      {!compact && (
        <span
          className={`text-[15px] font-semibold tracking-tight whitespace-nowrap shrink-0 ${
            inverted ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          Fayaz Nexus
        </span>
      )}
    </div>
  );
};
