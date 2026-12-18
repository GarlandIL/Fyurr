"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { VenueForm } from "@/components/venues/VenueForm";
import { AuthGateBanner } from "@/components/ui/AuthGateBanner";
import type { VenueFormValues } from "@/lib/validators";

export default function EditVenuePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["venue", params.id],
    queryFn: () => api.getVenue(params.id),
  });

  const venue = data?.venue;

  const handleUpdate = async (values: VenueFormValues) => {
    try {
      await api.updateVenue(params.id, values);
      await queryClient.invalidateQueries({ queryKey: ["venue", params.id] });
      await queryClient.invalidateQueries({ queryKey: ["venues"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Venue updated!");
      router.push(`/venues/${params.id}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update venue");
      throw err;
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href={`/venues/${params.id}`}
        className="text-sm font-medium text-gallery-faint hover:text-gallery-ink"
      >
        ← Back to Venue
      </Link>

      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gallery-ink sm:text-4xl">
        Edit {venue ? venue.name : "Venue"}
      </h1>

      <div className="mt-7">
        {authLoading || isLoading ? (
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        ) : !user ? (
          <AuthGateBanner actionLabel="edit this venue" />
        ) : !venue ? (
          <p className="text-sm text-gallery-muted">Venue not found.</p>
        ) : (
          <VenueForm
            submitLabel="Save Changes"
            defaultValues={{
              name: venue.name,
              city: venue.city,
              state: venue.state,
              address: venue.address,
              phone: venue.phone || "",
              genres: venue.genres,
              image_link: venue.image_link || "",
              website_link: venue.website_link || "",
              facebook_link: venue.facebook_link || "",
              seeking_talent: venue.seeking_talent,
              seeking_description: venue.seeking_description || "",
            }}
            onSubmit={handleUpdate}
          />
        )}
      </div>
    </div>
  );
}
