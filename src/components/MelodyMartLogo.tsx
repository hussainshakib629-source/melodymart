import React from "react";

export function MelodyMartLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/melodymart-logo.png"
        alt="MelodyMart — Your Music. Your Instruments. Your Melody."
        className={`${
          compact ? "h-10" : "h-12 sm:h-14"
        } w-auto object-contain mix-blend-screen brightness-110 contrast-115`}
      />
    </div>
  );
}
