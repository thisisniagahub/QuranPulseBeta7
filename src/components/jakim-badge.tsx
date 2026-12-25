import React from 'react';

interface JakimBadgeProps {
  isVerified: boolean;
}

/**
 * JakimBadge UI Component
 * 
 * Komponen ini memaparkan lencana "Disahkan JAKIM" di bawah paparan Mushaf.
 * Direka bentuk mengikut spesifikasi Premium OLED/Hacker Aesthetic (Pure Black, Zinc/Matte Grey, Aksen Minimum).
 */
export function JakimBadge({ isVerified }: JakimBadgeProps) {
  if (!isVerified) return null;

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#000] border border-[#22c55e] rounded-md shadow-[0_0_12px_rgba(34,197,94,0.15)] select-none">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="14" 
        height="14" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="#22c55e" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        className="flex-shrink-0"
      >
        <path d="M22 11.08V12a10 10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
      <span className="text-[11px] font-bold text-[#22c55e] tracking-widest uppercase font-sans">
        Disahkan JAKIM
      </span>
    </div>
  );
}
