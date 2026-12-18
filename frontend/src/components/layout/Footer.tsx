import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-gallery-border bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-sm font-extrabold uppercase tracking-[0.04em] text-gallery-ink">
            StageBook <span className="font-medium text-gallery-muted">/</span> Discover
          </p>
          <p className="mt-1 text-xs text-gallery-muted">
            Live music discovery, venue listings, and conflict-free show booking.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-sm text-gallery-muted" aria-label="Footer">
          <Link href="/shows" className="transition hover:text-gallery-ink">
            Shows
          </Link>
          <Link href="/venues" className="transition hover:text-gallery-ink">
            Venues
          </Link>
          <Link href="/artists" className="transition hover:text-gallery-ink">
            Artists
          </Link>
          <Link href="/shows/new" className="transition hover:text-gallery-ink">
            Book a Show
          </Link>
          <Link href="/login" className="transition hover:text-gallery-ink">
            Login
          </Link>
        </nav>
      </div>
    </footer>
  );
}
