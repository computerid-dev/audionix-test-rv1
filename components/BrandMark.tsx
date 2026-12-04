import React from 'react';

interface BrandMarkProps {
  className?: string;
}

/** Logo Audionix (headphone + gelombang + play), PNG transparan di public/logo-audionix.png. */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo-audionix.png"
      alt="Audionix"
      className={className}
      draggable={false}
      decoding="async"
    />
  );
}
