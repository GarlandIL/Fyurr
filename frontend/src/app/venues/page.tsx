"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { GENRES } from "@/lib/constants";
import { VenueCard } from "@/components/venues/VenueCard";
import { CardGridSkeleton, EmptyState } from "@/components/ui/EmptyState";

function VenuesDirectoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const qParam = searchParams.get("q") || "";
  const genreParam = searchParams.get("genre") || "";
  const seekingParam = searchParams.get("seeking") || "";
  const viewParam = searchParams.get("view") === "city" ? "city" : "grid";

  const [searchInput, setSearchInput] = useState(qParam);

  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    const qs = next.toString();
    router.replace(qs ? `/venues?${qs}` : "/venues", { scroll: false });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== qParam) {
        updateParams({ q: searchInput.trim() });
      }
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const { data, isLoading } = useQuery({
    queryKey: ["venues", { q: qParam, genre: genreParam, seeking: seekingParam }],
    queryFn: () =>
      api.listVenues({
        q: qParam || undefined,
        genre: genreParam || undefined,
        seeking: seekingParam || undefined,
        per_page: 50,
      }),
  });

  const hasFilters = Boolean(qParam || genreParam || seekingParam);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-gallery-ink sm:text-4xl">
            Venues
          </h1>
          <p className="mt-1 text-sm text-gallery-muted">
            Search by name, city, or{" "}
            <span className="font-medium text-gallery-ink">&ldquo;San Francisco, CA&rdquo;</span>
          </p>
        </div>
        <Link
          href="/venues/new"
          className="rounded-full bg-gallery-ink px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-gallery-accent"
        >
          List a Venue
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-gallery-border bg-white p-3.5 shadow-sm lg:flex-row lg:items-center">
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search venues, cities, or states..."
          aria-label="Search venues"
          className="flex-1 rounded-xl border border-gallery-border bg-gallery-bg px-3.5 py-2.5 text-sm text-gallery-ink placeholder:text-gallery-faint focus:border-gallery-accent focus:bg-white"
        />

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by genre"
            value={genreParam}
            onChange={(e) => updateParams({ genre: e.target.value })}
            className="rounded-xl border border-gallery-border bg-gallery-bg px-3.5 py-2.5 text-sm text-gallery-ink focus:border-gallery-accent focus:bg-white"
          >
            <option value="">All Genres</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => updateParams({ seeking: seekingParam === "true" ? "" : "true" })}
            aria-pressed={seekingParam === "true"}
            className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
              seekingParam === "true"
                ? "border-gallery-ink bg-gallery-ink text-white"
                : "border-gallery-border bg-white text-gallery-muted hover:text-gallery-ink"
            }`}
          >
            Seeking Talent
          </button>

          <div className="flex rounded-xl bg-gallery-subtle p-1">
            <button
              type="button"
              onClick={() => updateParams({ view: "" })}
              aria-pressed={viewParam === "grid"}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewParam === "grid"
                  ? "bg-white text-gallery-ink shadow-sm"
                  : "text-gallery-muted hover:text-gallery-ink"
              }`}
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => updateParams({ view: "city" })}
              aria-pressed={viewParam === "city"}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewParam === "city"
                  ? "bg-white text-gallery-ink shadow-sm"
                  : "text-gallery-muted hover:text-gallery-ink"
              }`}
            >
              By City
            </button>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="mt-5 flex items-center justify-between text-xs font-medium text-gallery-faint">
        <span>
          {isLoading
            ? "Loading venues..."
            : `${data?.pagination.total ?? 0} venue${data?.pagination.total === 1 ? "" : "s"}`}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              router.replace("/venues", { scroll: false });
            }}
            className="font-semibold text-gallery-accent hover:text-gallery-accentHover"
          >
            Reset filters
          </button>
        )}
      </div>

      <div className="mt-6">
        {isLoading ? (
          <CardGridSkeleton count={6} />
        ) : !data || data.items.length === 0 ? (
          <EmptyState
            title="No venues match your filters"
            description="Try broadening your search terms, clearing the genre filter, or listing a brand-new venue."
            actionLabel="List a Venue"
            actionHref="/venues/new"
            onReset={
              hasFilters
                ? () => {
                    setSearchInput("");
                    router.replace("/venues", { scroll: false });
                  }
                : undefined
            }
          />
        ) : viewParam === "city" ? (
          <div className="space-y-12">
            {data.areas.map((area) => (
              <section key={`${area.city}-${area.state}`}>
                <div className="mb-5 flex items-baseline justify-between border-b border-gallery-border pb-2.5">
                  <h2 className="font-display text-xl font-bold tracking-tight text-gallery-ink">
                    {area.city}, {area.state}
                  </h2>
                  <span className="text-xs font-medium text-gallery-faint">
                    {area.venues.length} {area.venues.length === 1 ? "venue" : "venues"}
                  </span>
                </div>
                <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
                  {area.venues.map((venue) => (
                    <VenueCard key={venue.id} venue={venue} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((venue) => (
              <VenueCard key={venue.id} venue={venue} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function VenuesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <CardGridSkeleton count={6} />
        </div>
      }
    >
      <VenuesDirectoryContent />
    </Suspense>
  );
}
