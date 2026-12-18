import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-gallery-accent">404</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-gallery-ink">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-gallery-muted">
        The venue, artist, or schedule you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-full bg-gallery-ink px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gallery-accent"
      >
        Back to Home
      </Link>
    </div>
  );
}
