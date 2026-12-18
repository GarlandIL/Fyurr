import React from "react";
import Link from "next/link";
import type { ArtistSummary } from "@/types";
import { FallbackImage } from "@/components/ui/FallbackImage";

export function ArtistCard({ artist }: { artist: ArtistSummary }) {
  return (
    <Link href={`/artists/${artist.id}`} className="group block">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gallery-subtle">
        <FallbackImage
          src={artist.image_link}
          alt={artist.name}
          kind="artist"
          className="h-full w-full transition duration-300 group-hover:scale-[1.03]"
        />
        {artist.seeking_venue && (
          <span className="absolute left-2.5 top-2.5 bg-white/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-gallery-ink">
            Seeking Venues
          </span>
        )}
      </div>

      <div className="pt-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate font-display text-[17px] font-bold leading-snug tracking-tight text-gallery-ink transition group-hover:opacity-70">
            {artist.name}
          </h3>
          <span className="shrink-0 text-xs text-gallery-muted">
            {artist.upcoming_shows_count} upcoming
          </span>
        </div>

        <p className="mt-0.5 text-sm text-gallery-muted">
          {artist.city}, {artist.state}
        </p>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {artist.genres.slice(0, 3).map((genre) => (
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
