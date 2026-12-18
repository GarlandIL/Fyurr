"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { ArtistForm } from "@/components/artists/ArtistForm";
import { AuthGateBanner } from "@/components/ui/AuthGateBanner";
import type { ArtistFormValues } from "@/lib/validators";

export default function NewArtistPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isLoading } = useAuth();

  const handleCreate = async (values: ArtistFormValues) => {
    try {
      const res = await api.createArtist(values);
      await queryClient.invalidateQueries({ queryKey: ["artists"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Listed "${res.artist.name}"!`);
      router.push(`/artists/${res.artist.id}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not create artist");
      throw err;
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/artists" className="text-sm font-medium text-gallery-faint hover:text-gallery-ink">
        ← Back to Artists
      </Link>

      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gallery-ink sm:text-4xl">
        List a New Artist
      </h1>
      <p className="mt-1.5 text-sm text-gallery-muted">
        Create your band or solo performer profile so venue talent buyers can book you.
      </p>

      <div className="mt-7">
        {isLoading ? (
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        ) : !user ? (
          <AuthGateBanner actionLabel="list a new artist" />
        ) : (
          <ArtistForm submitLabel="Publish Artist Profile" onSubmit={handleCreate} />
        )}
      </div>
    </div>
  );
}
