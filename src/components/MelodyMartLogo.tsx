import React from "react";

export function MelodyMartLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center select-none shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/melodymart-logo.png"
        alt="MelodyMart — Your Music. Your Instruments. Your Melody."
        className={`${
          compact ? "h-12 sm:h-14" : "h-13 sm:h-16 lg:h-[72px]"
        } w-auto object-contain mix-blend-screen brightness-110 contrast-115`}
      />
    </div>
  );
}
