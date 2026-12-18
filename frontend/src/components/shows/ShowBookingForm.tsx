"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { showFormSchema, type ShowFormValues } from "@/lib/validators";
import { ApiError } from "@/lib/api";
import { formatShowDate } from "@/lib/constants";
import type { ArtistSummary, ShowItem, VenueSummary } from "@/types";

interface ShowBookingFormProps {
  artists: ArtistSummary[];
  venues: VenueSummary[];
  initialArtistId?: number;
  initialVenueId?: number;
  onSubmit: (values: ShowFormValues) => Promise<void>;
}

const INPUT_CLASS =
  "w-full rounded-xl border border-gallery-border bg-white px-3.5 py-2.5 text-sm text-gallery-ink placeholder:text-gallery-faint transition focus:border-gallery-accent";

function defaultDateTimeLocal(): string {
  const date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  date.setHours(20, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function ShowBookingForm({
  artists,
  venues,
  initialArtistId,
  initialVenueId,
  onSubmit,
}: ShowBookingFormProps) {
  const [conflictBanner, setConflictBanner] = useState<{
    message: string;
    conflictShow?: ShowItem;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ShowFormValues>({
    resolver: zodResolver(showFormSchema),
    defaultValues: {
      artist_id: initialArtistId || artists[0]?.id || 0,
      venue_id: initialVenueId || venues[0]?.id || 0,
      start_time: defaultDateTimeLocal(),
      duration_minutes: 120,
      notes: "",
    },
  });

  const submitHandler = async (values: ShowFormValues) => {
    setConflictBanner(null);
    try {
      await onSubmit(values);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setConflictBanner({ message: err.message, conflictShow: err.conflictShow });
        }
        if (err.details) {
          Object.entries(err.details).forEach(([field, message]) => {
            setError(field as keyof ShowFormValues, { message });
          });
        }
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(submitHandler)}
      noValidate
      className="space-y-6 rounded-2xl border border-gallery-border bg-white p-6 shadow-sm sm:p-8"
    >
      {conflictBanner && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <p className="font-semibold text-red-700">Schedule Conflict Detected</p>
          <p className="mt-1">{conflictBanner.message}</p>
          {conflictBanner.conflictShow && (
            <p className="mt-2 text-xs text-red-700/80">
              Existing booking: {conflictBanner.conflictShow.artist_name} at{" "}
              {conflictBanner.conflictShow.venue_name} (
              {formatShowDate(conflictBanner.conflictShow.start_time)})
            </p>
          )}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="show-artist" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            Select Artist *
          </label>
          <select id="show-artist" className={INPUT_CLASS} {...register("artist_id")}>
            <option value={0}>Choose an artist...</option>
            {artists.map((artist) => (
              <option key={artist.id} value={artist.id}>
                {artist.name} ({artist.city}, {artist.state})
              </option>
            ))}
          </select>
          {errors.artist_id && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.artist_id.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="show-venue" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            Select Venue *
          </label>
          <select id="show-venue" className={INPUT_CLASS} {...register("venue_id")}>
            <option value={0}>Choose a venue...</option>
            {venues.map((venue) => (
              <option key={venue.id} value={venue.id}>
                {venue.name} ({venue.city}, {venue.state})
              </option>
            ))}
          </select>
          {errors.venue_id && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.venue_id.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="show-start" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            Date &amp; Start Time *
          </label>
          <input
            id="show-start"
            type="datetime-local"
            aria-invalid={Boolean(errors.start_time)}
            className={INPUT_CLASS}
            {...register("start_time")}
          />
          {errors.start_time && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.start_time.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="show-duration" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            Set Duration *
          </label>
          <select id="show-duration" className={INPUT_CLASS} {...register("duration_minutes")}>
            <option value={60}>60 minutes (1 hr)</option>
            <option value={90}>90 minutes (1.5 hrs)</option>
            <option value={120}>120 minutes (2 hrs)</option>
            <option value={150}>150 minutes (2.5 hrs)</option>
            <option value={180}>180 minutes (3 hrs)</option>
          </select>
          {errors.duration_minutes && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.duration_minutes.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="show-notes" className="mb-1.5 block text-sm font-medium text-gallery-ink">
          Show Notes / Billing Details
        </label>
        <textarea
          id="show-notes"
          rows={3}
          placeholder="e.g., Doors at 7:30 PM, acoustic opening set, album release celebration..."
          className={INPUT_CLASS}
          {...register("notes")}
        />
        {errors.notes && (
          <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
            {errors.notes.message}
          </p>
        )}
      </div>

      <p className="rounded-xl bg-gallery-subtle px-4 py-3 text-xs text-gallery-muted">
        Double-booking protection automatically checks both the artist&apos;s and venue&apos;s
        schedules before confirming.
      </p>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-gallery-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-gallery-accentHover disabled:opacity-60"
      >
        {isSubmitting ? "Booking Show..." : "Confirm & Book Show"}
      </button>
    </form>
  );
}
