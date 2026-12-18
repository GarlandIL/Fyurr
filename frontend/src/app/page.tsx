"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { FallbackImage } from "@/components/ui/FallbackImage";
import { VenueCard } from "@/components/venues/VenueCard";
import { ArtistCard } from "@/components/artists/ArtistCard";
import { CardGridSkeleton, EmptyState } from "@/components/ui/EmptyState";

const CITY_TABS = [
  { key: "ALL", label: "ALL", match: "" },
  { key: "SF", label: "SF", match: "San Francisco" },
  { key: "NYC", label: "NYC", match: "New York" },
  { key: "AUSTIN", label: "AUSTIN", match: "Austin" },
  { key: "NASHVILLE", label: "NASHVILLE", match: "Nashville" },
  { key: "CHICAGO", label: "CHICAGO", match: "Chicago" },
  { key: "SEATTLE", label: "SEATTLE", match: "Seattle" },
] as const;

const COLLAGE_PHOTOS = {
  left: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=85",
  center: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1000&q=85",
  right: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1000&q=85",
};

function formatGalleryDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default function HomePage() {
  const [activeCity, setActiveCity] = useState<string>("ALL");

  const venuesQuery = useQuery({
    queryKey: ["venues", "home-gallery"],
    queryFn: () => api.listVenues({ per_page: 50 }),
  });

  const artistsQuery = useQuery({
    queryKey: ["artists", "home-gallery"],
    queryFn: () => api.listArtists({ per_page: 50 }),
  });

  const showsQuery = useQuery({
    queryKey: ["shows", "home-gallery"],
    queryFn: () => api.listShows({ status: "upcoming", per_page: 50 }),
  });

  const isLoading = venuesQuery.isLoading || artistsQuery.isLoading || showsQuery.isLoading;
  const isError = venuesQuery.isError || artistsQuery.isError || showsQuery.isError;

  const activeTabObj = CITY_TABS.find((t) => t.key === activeCity) ?? CITY_TABS[0];

  // Map artist genres by id so show cards display authentic uppercase genre pills
  const artistGenresMap = useMemo(() => {
    const map = new Map<number, string[]>();
    (artistsQuery.data?.items ?? []).forEach((a) => map.set(a.id, a.genres));
    return map;
  }, [artistsQuery.data]);

  const filteredShows = useMemo(() => {
    const items = showsQuery.data?.items ?? [];
    if (!activeTabObj.match) return items;
    return items.filter((s) => s.venue_city.toLowerCase() === activeTabObj.match.toLowerCase());
  }, [showsQuery.data, activeTabObj]);

  const filteredVenues = useMemo(() => {
    const items = venuesQuery.data?.items ?? [];
    if (!activeTabObj.match) return items;
    return items.filter((v) => v.city.toLowerCase() === activeTabObj.match.toLowerCase());
  }, [venuesQuery.data, activeTabObj]);

  const filteredArtists = useMemo(() => {
    const items = artistsQuery.data?.items ?? [];
    if (!activeTabObj.match) return items;
    return items.filter((a) => a.city.toLowerCase() === activeTabObj.match.toLowerCase());
  }, [artistsQuery.data, activeTabObj]);

  // Dynamically pull photos from active city listings when available, falling back to curated concert shots
  const leftPhoto = filteredArtists[0]?.image_link || COLLAGE_PHOTOS.left;
  const centerPhoto = filteredVenues[0]?.image_link || COLLAGE_PHOTOS.center;
  const rightPhoto =
    filteredShows[1]?.venue_image_link ||
    filteredVenues[1]?.image_link ||
    COLLAGE_PHOTOS.right;

  return (
    <div>
      {/* Overlapping 3-Photo Concert Collage Hero + Cutout Headline */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pb-14 sm:pt-12 lg:px-8">
        {/* Desktop / Tablet Overlapping Collage */}
        <div className="relative mx-auto hidden h-[390px] w-full md:block lg:h-[430px]">
          {/* Photo 1: Top-Left Stage Performer */}
          <div className="absolute left-0 top-0 z-10 h-[66%] w-[41%] overflow-hidden bg-gallery-subtle">
            <FallbackImage
              src={leftPhoto}
              alt="Live musician performing on stage"
              kind="artist"
              className="h-full w-full"
            />
          </div>

          {/* Photo 3: Right Festival / Venue Stage (extends lower) */}
          <div className="absolute bottom-0 right-0 top-[2%] z-10 w-[37%] overflow-hidden bg-gallery-subtle">
            <FallbackImage
              src={rightPhoto}
              alt="Live concert stage and audience"
              kind="venue"
              className="h-full w-full"
            />
          </div>

          {/* Photo 2: Center Overlapping Concert Crowd */}
          <div className="absolute left-[33%] top-[14%] z-20 h-[72%] w-[40%] overflow-hidden bg-gallery-ink shadow-[0_18px_40px_rgba(0,0,0,0.22)]">
            <FallbackImage
              src={centerPhoto}
              alt="Concert crowd under stage lights"
              kind="show"
              className="h-full w-full"
            />
          </div>

          {/* Signature Cutout Headline Block notched cleanly into bottom-left */}
          <div className="absolute bottom-0 left-0 z-30 bg-gallery-bg pb-1 pr-8 pt-5 lg:pr-10 lg:pt-6">
            <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.98] tracking-[-0.03em] text-gallery-ink lg:text-[46px]">
              Discover Live Music
              <br />
              In Your City
            </h1>
          </div>
        </div>

        {/* Mobile Responsive Collage */}
        <div className="md:hidden">
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-7 aspect-[4/3] overflow-hidden bg-gallery-subtle">
              <FallbackImage
                src={leftPhoto}
                alt="Live musician performing on stage"
                kind="artist"
                className="h-full w-full"
              />
            </div>
            <div className="col-span-5 aspect-[4/3] overflow-hidden bg-gallery-subtle">
              <FallbackImage
                src={centerPhoto}
                alt="Concert crowd under stage lights"
                kind="show"
                className="h-full w-full"
              />
            </div>
          </div>
          <h1 className="mt-5 font-display text-3xl font-extrabold uppercase leading-[1.0] tracking-[-0.03em] text-gallery-ink sm:text-4xl">
            Discover Live Music
            <br />
            In Your City
          </h1>
        </div>
      </section>

      {/* Full-Width Horizontal City Tab Strip */}
      <div className="border-y border-gallery-border bg-white">
        <div
          className="mx-auto flex max-w-6xl items-center overflow-x-auto px-4 sm:px-6 lg:px-8"
          role="tablist"
          aria-label="Filter live shows by city"
        >
          {CITY_TABS.map((tab) => {
            const active = activeCity === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCity(tab.key)}
                className={`relative shrink-0 flex-1 whitespace-nowrap px-5 py-4 text-center font-display text-xs font-bold uppercase tracking-[0.08em] transition ${
                  active
                    ? "text-gallery-ink"
                    : "text-gallery-muted hover:text-gallery-ink"
                }`}
              >
                {tab.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-gallery-ink"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Gallery Discovery Content */}
      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        {isError && (
          <div className="mb-8 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Unable to connect to the StageBook API at{" "}
            <code className="font-semibold">http://localhost:5000</code>. Make sure the Flask
            backend is running.
          </div>
        )}

        {/* Primary 3-Column Photo-First Live Shows Grid */}
        <section>
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xs font-bold uppercase tracking-[0.12em] text-gallery-muted">
              {activeTabObj.match
                ? `Upcoming Shows in ${activeTabObj.match}`
                : "Upcoming Live Shows"}
            </h2>
            <Link
              href="/shows"
              className="text-xs font-semibold uppercase tracking-wider text-gallery-ink underline decoration-gallery-border underline-offset-4 transition hover:decoration-gallery-ink"
            >
              View all shows
            </Link>
          </div>

          {isLoading ? (
            <CardGridSkeleton count={6} />
          ) : filteredShows.length === 0 ? (
            <EmptyState
              title={`No upcoming shows in ${activeTabObj.match || "this city"}`}
              description="Be the first to schedule a live bill here or browse all cities."
              actionLabel="Book a Show"
              actionHref="/shows/new"
              onReset={activeCity !== "ALL" ? () => setActiveCity("ALL") : undefined}
            />
          ) : (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {filteredShows.slice(0, 6).map((show) => {
                const genres = artistGenresMap.get(show.artist_id) ?? [];
                const genreLabel =
                  genres.length > 0
                    ? genres.slice(0, 2).join(" / ")
                    : `${show.venue_city}, ${show.venue_state}`;
                return (
                  <article key={show.id} className="group">
                    <Link
                      href={`/artists/${show.artist_id}`}
                      className="block overflow-hidden bg-gallery-subtle"
                    >
                      <FallbackImage
                        src={show.artist_image_link || show.venue_image_link}
                        alt={`${show.artist_name} at ${show.venue_name}`}
                        kind="show"
                        className="aspect-[16/10] w-full transition duration-300 group-hover:scale-[1.03]"
                      />
                    </Link>

                    <div className="pt-3.5">
                      <Link
                        href={`/artists/${show.artist_id}`}
                        className="block font-display text-[17px] font-bold leading-snug tracking-tight text-gallery-ink transition group-hover:opacity-70"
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
                        {formatGalleryDate(show.start_time)}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <span className="inline-block border border-gallery-border bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-gallery-muted">
                          {genreLabel}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Venues Discovery Row */}
        <section className="mt-20 border-t border-gallery-border pt-12">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xs font-bold uppercase tracking-[0.12em] text-gallery-muted">
              {activeTabObj.match ? `Venues in ${activeTabObj.match}` : "Featured Venues"}
            </h2>
            <Link
              href={
                activeTabObj.match
                  ? `/venues?q=${encodeURIComponent(activeTabObj.match)}`
                  : "/venues"
              }
              className="text-xs font-semibold uppercase tracking-wider text-gallery-ink underline decoration-gallery-border underline-offset-4 transition hover:decoration-gallery-ink"
            >
              Explore all venues
            </Link>
          </div>

          {isLoading ? (
            <CardGridSkeleton count={3} />
          ) : (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {filteredVenues.slice(0, 3).map((venue) => (
                <VenueCard key={venue.id} venue={venue} />
              ))}
            </div>
          )}
        </section>

        {/* Artists Discovery Row */}
        <section className="mt-20 border-t border-gallery-border pt-12">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xs font-bold uppercase tracking-[0.12em] text-gallery-muted">
              {activeTabObj.match ? `Artists in ${activeTabObj.match}` : "Featured Artists"}
            </h2>
            <Link
              href={
                activeTabObj.match
                  ? `/artists?q=${encodeURIComponent(activeTabObj.match)}`
                  : "/artists"
              }
              className="text-xs font-semibold uppercase tracking-wider text-gallery-ink underline decoration-gallery-border underline-offset-4 transition hover:decoration-gallery-ink"
            >
              Explore all artists
            </Link>
          </div>

          {isLoading ? (
            <CardGridSkeleton count={3} />
          ) : (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {filteredArtists.slice(0, 3).map((artist) => (
                <ArtistCard key={artist.id} artist={artist} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
