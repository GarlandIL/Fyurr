"use client";

import React, { useState } from "react";

interface FallbackImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  kind?: "venue" | "artist" | "show";
}

export function FallbackImage({
  src,
  alt,
  className = "",
  kind = "venue",
}: FallbackImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const label = kind === "artist" ? "Artist" : kind === "show" ? "Live Show" : "Venue";
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 px-4 text-center ${className}`}
      >
        <span
          aria-hidden="true"
          className="text-[11px] font-semibold uppercase tracking-widest text-slate-500"
        >
          {label}
        </span>
        <span
          aria-hidden="true"
          className="mt-1 line-clamp-2 font-display text-lg font-bold tracking-tight text-slate-700"
        >
          {alt}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
