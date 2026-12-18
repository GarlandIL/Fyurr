import React from "react";
import Link from "next/link";
import type { ShowItem } from "@/types";
import { formatShortDate } from "@/lib/constants";
import { FallbackImage } from "@/components/ui/FallbackImage";

interface ShowCardProps {
  show: ShowItem;
  canCancel?: boolean;
  onCancel?: (show: ShowItem) => void;
}

export function ShowCard({ show, canCancel = false, onCancel }: ShowCardProps) {
  const { month, day, time } = formatShortDate(show.start_time);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gallery-subtle">
        <FallbackImage
          src={show.artist_image_link || show.venue_image_link}
          alt={`${show.artist_name} at ${show.venue_name}`}
          kind="show"
          className="h-full w-full transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute left-2.5 top-2.5 bg-white/95 px-2.5 py-1 text-center">
          <span className="block text-[9px] font-bold uppercase tracking-wider text-gallery-muted">
            {month}
          </span>
          <span className="block font-display text-base font-extrabold leading-none text-gallery-ink">
            {day}
          </span>
        </div>
        {canCancel && onCancel && (
          <button
            type="button"
            onClick={() => onCancel(show)}
            className="absolute right-2.5 top-2.5 bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gallery-ink transition hover:bg-red-600 hover:text-white"
          >
            Cancel
          </button>
        )}
      </div>

      <div className="pt-3.5">
        <Link
          href={`/artists/${show.artist_id}`}
          className="block font-display text-[17px] font-bold leading-snug tracking-tight text-gallery-ink transition hover:opacity-70"
        >
          {show.artist_name}
        </Link>

        <p className="mt-0.5 text-sm text-gallery-muted">
          <Link
            href={`/venues/${show.venue_id}`}
            className="transition hover:text-gallery-ink"
          >
            {show.venue_name}
          </Link>
          {" · "}
          {month} {day}, {time}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="border border-gallery-border bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-gallery-muted">
            {show.venue_city}, {show.venue_state}
          </span>
          <span className="border border-gallery-border bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-gallery-muted">
            {show.duration_minutes} MIN
          </span>
        </div>
      </div>
    </article>
  );
}
