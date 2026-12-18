"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { GENRES } from "@/lib/constants";
import { ArtistCard } from "@/components/artists/ArtistCard";
import { CardGridSkeleton, EmptyState } from "@/components/ui/EmptyState";

function ArtistsDirectoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const qParam = searchParams.get("q") || "";
  const genreParam = searchParams.get("genre") || "";
  const seekingParam = searchParams.get("seeking") || "";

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
    router.replace(qs ? `/artists?${qs}` : "/artists", { scroll: false });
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
    queryKey: ["artists", { q: qParam, genre: genreParam, seeking: seekingParam }],
    queryFn: () =>
      api.listArtists({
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
            Artists
          </h1>
          <p className="mt-1 text-sm text-gallery-muted">
            Search by artist name, city, or{" "}
            <span className="font-medium text-gallery-ink">&ldquo;Austin, TX&rdquo;</span>
          </p>
        </div>
        <Link
          href="/artists/new"
          className="rounded-full bg-gallery-ink px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-gallery-accent"
        >
          List an Artist
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-gallery-border bg-white p-3.5 shadow-sm lg:flex-row lg:items-center">
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search artists, cities, or states..."
          aria-label="Search artists"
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
            Seeking Venues
          </button>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between text-xs font-medium text-gallery-faint">
        <span>
          {isLoading
            ? "Loading artists..."
            : `${data?.pagination.total ?? 0} artist${data?.pagination.total === 1 ? "" : "s"}`}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              router.replace("/artists", { scroll: false });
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
            title="No artists match your filters"
            description="Try a different search query, clear your genre filter, or add a new artist profile."
            actionLabel="List an Artist"
            actionHref="/artists/new"
            onReset={
              hasFilters
                ? () => {
                  setSearchInput("");
                  router.replace("/artists", { scroll: false });
                }
                : undefined
            }
          />
        ) : (
          <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            {data.items.map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ArtistsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <CardGridSkeleton count={6} />
        </div>
      }
    >
      <ArtistsDirectoryContent />
    </Suspense>
  );
}
