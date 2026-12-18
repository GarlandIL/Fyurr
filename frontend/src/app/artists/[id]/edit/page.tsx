"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { ArtistForm } from "@/components/artists/ArtistForm";
import { AuthGateBanner } from "@/components/ui/AuthGateBanner";
import type { ArtistFormValues } from "@/lib/validators";

export default function EditArtistPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["artist", params.id],
    queryFn: () => api.getArtist(params.id),
  });

  const artist = data?.artist;

  const handleUpdate = async (values: ArtistFormValues) => {
    try {
      await api.updateArtist(params.id, values);
      await queryClient.invalidateQueries({ queryKey: ["artist", params.id] });
      await queryClient.invalidateQueries({ queryKey: ["artists"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Artist profile updated!");
      router.push(`/artists/${params.id}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update artist");
      throw err;
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href={`/artists/${params.id}`}
        className="text-sm font-medium text-gallery-faint hover:text-gallery-ink"
      >
        ← Back to Artist
      </Link>

      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gallery-ink sm:text-4xl">
        Edit {artist ? artist.name : "Artist"}
      </h1>

      <div className="mt-7">
        {authLoading || isLoading ? (
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        ) : !user ? (
          <AuthGateBanner actionLabel="edit this artist profile" />
        ) : !artist ? (
          <p className="text-sm text-gallery-muted">Artist not found.</p>
        ) : (
          <ArtistForm
            submitLabel="Save Changes"
            defaultValues={{
              name: artist.name,
              city: artist.city,
              state: artist.state,
              phone: artist.phone || "",
              genres: artist.genres,
              image_link: artist.image_link || "",
              website_link: artist.website_link || "",
              facebook_link: artist.facebook_link || "",
              seeking_venue: artist.seeking_venue,
              seeking_description: artist.seeking_description || "",
            }}
            onSubmit={handleUpdate}
          />
        )}
      </div>
    </div>
  );
}
