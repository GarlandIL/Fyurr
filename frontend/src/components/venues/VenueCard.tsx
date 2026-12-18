import React from "react";
import Link from "next/link";
import type { VenueSummary } from "@/types";
import { FallbackImage } from "@/components/ui/FallbackImage";

export function VenueCard({ venue }: { venue: VenueSummary }) {
  return (
    <Link href={`/venues/${venue.id}`} className="group block">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gallery-subtle">
        <FallbackImage
          src={venue.image_link}
          alt={venue.name}
          kind="venue"
          className="h-full w-full transition duration-300 group-hover:scale-[1.03]"
        />
        {venue.seeking_talent && (
          <span className="absolute left-2.5 top-2.5 bg-white/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-gallery-ink">
            Seeking Talent
          </span>
        )}
      </div>

      <div className="pt-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate font-display text-[17px] font-bold leading-snug tracking-tight text-gallery-ink transition group-hover:opacity-70">
            {venue.name}
          </h3>
          <span className="shrink-0 text-xs text-gallery-muted">
            {venue.upcoming_shows_count} upcoming
          </span>
        </div>

        <p className="mt-0.5 text-sm text-gallery-muted">
          {venue.city}, {venue.state}
        </p>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {venue.genres.slice(0, 3).map((genre) => (
            <span
              key={genre}
              className="border border-gallery-border bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-gallery-muted"
            >
              {genre}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
