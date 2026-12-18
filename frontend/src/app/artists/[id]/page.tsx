"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { formatShowDate } from "@/lib/constants";
import { FallbackImage } from "@/components/ui/FallbackImage";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export default function ArtistDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["artist", params.id],
    queryFn: () => api.getArtist(params.id),
  });

  const artist = data?.artist;
  const canManage = Boolean(user && artist && (artist.owner_id === null || artist.owner_id === user.id));

  const handleDelete = async () => {
    if (!artist) return;
    try {
      setDeleting(true);
      await api.deleteArtist(artist.id);
      await queryClient.invalidateQueries({ queryKey: ["artists"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Deleted "${artist.name}"`);
      router.push("/artists");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not delete artist");
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (isError || !artist) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-gallery-ink">Artist not found</h1>
        <p className="mt-2 text-sm text-gallery-muted">
          This artist profile may have been removed or the URL is incorrect.
        </p>
        <Link
          href="/artists"
          className="mt-6 inline-block rounded-full bg-gallery-ink px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Artists
        </Link>
      </div>
    );
  }

  const activeShows = tab === "upcoming" ? artist.upcoming_shows : artist.past_shows;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/artists" className="text-sm font-medium text-gallery-faint hover:text-gallery-ink">
        ← All Artists
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl bg-gallery-subtle">
            <FallbackImage
              src={artist.image_link}
              alt={artist.name}
              kind="artist"
              className="aspect-square w-full"
            />
          </div>
        </div>

        <div className="flex flex-col justify-center lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-medium text-gallery-muted">
              {artist.city}, {artist.state}
            </span>
            {artist.seeking_venue && (
              <span className="rounded-full bg-gallery-accentSoft px-3 py-0.5 text-xs font-semibold text-gallery-accent">
                Seeking Venues
              </span>
            )}
          </div>

          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-gallery-ink">
            {artist.name}
          </h1>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {artist.genres.map((genre) => (
              <span
                key={genre}
                className="rounded-md bg-gallery-subtle px-2.5 py-1 text-xs font-medium text-gallery-muted"
              >
                {genre}
              </span>
            ))}
          </div>

          <dl className="mt-6 divide-y divide-gallery-border border-y border-gallery-border text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-gallery-faint">Based In</dt>
              <dd className="font-medium text-gallery-ink">
                {artist.city}, {artist.state}
              </dd>
            </div>
            {artist.phone && (
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-gallery-faint">Booking</dt>
                <dd className="font-medium text-gallery-ink">{artist.phone}</dd>
              </div>
            )}
            {artist.website_link && (
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-gallery-faint">Website</dt>
                <dd className="truncate">
                  <a
                    href={artist.website_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-gallery-accent hover:underline"
                  >
                    {artist.website_link}
                  </a>
                </dd>
              </div>
            )}
          </dl>

          {artist.seeking_venue && artist.seeking_description && (
            <div className="mt-5 rounded-xl bg-gallery-accentSoft px-4 py-3.5">
              <p className="text-xs font-semibold text-gallery-accent">Tour &amp; Booking Note</p>
              <p className="mt-1 text-sm leading-relaxed text-gallery-ink">
                {artist.seeking_description}
              </p>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={`/shows/new?artistId=${artist.id}`}
              className="rounded-full bg-gallery-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gallery-accentHover"
            >
              Book This Artist
            </Link>

            {canManage && (
              <>
                <Link
                  href={`/artists/${artist.id}/edit`}
                  className="rounded-full border border-gallery-border bg-white px-4 py-2.5 text-sm font-medium text-gallery-ink transition hover:bg-gallery-subtle"
                >
                  Edit Profile
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-600 hover:text-white"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Shows section */}
      <section className="mt-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gallery-border pb-4">
          <div className="flex gap-2" role="tablist" aria-label="Artist shows">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "upcoming"}
              onClick={() => setTab("upcoming")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === "upcoming"
                  ? "bg-gallery-ink text-white"
                  : "bg-white text-gallery-muted hover:text-gallery-ink"
                }`}
            >
              Upcoming ({artist.upcoming_shows_count})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "past"}
              onClick={() => setTab("past")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === "past"
                  ? "bg-gallery-ink text-white"
                  : "bg-white text-gallery-muted hover:text-gallery-ink"
                }`}
            >
              Past ({artist.past_shows_count})
            </button>
          </div>
        </div>

        {activeShows.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-gallery-faint">
            No {tab} shows scheduled for {artist.name} yet.
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activeShows.map((show) => (
              <Link
                key={show.id}
                href={`/venues/${show.venue_id}`}
                className="group overflow-hidden rounded-2xl border border-gallery-border bg-white transition hover:border-slate-300 hover:shadow-md"
              >
                <FallbackImage
                  src={show.venue_image_link}
                  alt={show.venue_name}
                  kind="venue"
                  className="aspect-[16/10] w-full"
                />
                <div className="p-4">
                  <p className="text-xs font-semibold text-gallery-accent">
                    {formatShowDate(show.start_time)}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-gallery-ink group-hover:text-gallery-accent">
                    {show.venue_name}
                  </h3>
                  <p className="mt-0.5 text-xs text-gallery-faint">
                    {show.venue_city}, {show.venue_state}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title={`Delete ${artist.name}?`}
        description="This permanently deletes the artist profile and any scheduled shows linked to them. This action cannot be undone."
        confirmLabel="Delete Artist"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
