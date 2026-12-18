"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { ShowBookingForm } from "@/components/shows/ShowBookingForm";
import { AuthGateBanner } from "@/components/ui/AuthGateBanner";
import type { ShowFormValues } from "@/lib/validators";

function BookShowContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();

  const initialArtistId = Number(searchParams.get("artistId") || 0) || undefined;
  const initialVenueId = Number(searchParams.get("venueId") || 0) || undefined;

  const venuesQuery = useQuery({
    queryKey: ["venues", "booking-options"],
    queryFn: () => api.listVenues({ per_page: 100, sort: "name" }),
  });

  const artistsQuery = useQuery({
    queryKey: ["artists", "booking-options"],
    queryFn: () => api.listArtists({ per_page: 100, sort: "name" }),
  });

  const handleBook = async (values: ShowFormValues) => {
    try {
      const res = await api.createShow(values);
      await queryClient.invalidateQueries({ queryKey: ["shows"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      await queryClient.invalidateQueries({ queryKey: ["venues"] });
      await queryClient.invalidateQueries({ queryKey: ["artists"] });
      toast.success(`Booked ${res.show.artist_name} at ${res.show.venue_name}!`);
      router.push("/shows");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not book show");
      throw err;
    }
  };

  const loadingOptions = authLoading || venuesQuery.isLoading || artistsQuery.isLoading;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/shows" className="text-sm font-medium text-gallery-faint hover:text-gallery-ink">
        ← Back to Shows
      </Link>

      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gallery-ink sm:text-4xl">
        Book a Live Show
      </h1>
      <p className="mt-1.5 text-sm text-gallery-muted">
        Pair an artist with a venue and choose a date. StageBook checks both calendars for overlaps
        automatically.
      </p>

      <div className="mt-7">
        {loadingOptions ? (
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        ) : !user ? (
          <AuthGateBanner actionLabel="book a live show" />
        ) : (
          <ShowBookingForm
            artists={artistsQuery.data?.items ?? []}
            venues={venuesQuery.data?.items ?? []}
            initialArtistId={initialArtistId}
            initialVenueId={initialVenueId}
            onSubmit={handleBook}
          />
        )}
      </div>
    </div>
  );
}

export default function NewShowPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <BookShowContent />
    </Suspense>
  );
}
