"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { VenueForm } from "@/components/venues/VenueForm";
import { AuthGateBanner } from "@/components/ui/AuthGateBanner";
import type { VenueFormValues } from "@/lib/validators";

export default function NewVenuePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isLoading } = useAuth();

  const handleCreate = async (values: VenueFormValues) => {
    try {
      const res = await api.createVenue(values);
      await queryClient.invalidateQueries({ queryKey: ["venues"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success(`Listed "${res.venue.name}"!`);
      router.push(`/venues/${res.venue.id}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not create venue");
      throw err;
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/venues" className="text-sm font-medium text-gallery-faint hover:text-gallery-ink">
        ← Back to Venues
      </Link>

      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gallery-ink sm:text-4xl">
        List a New Venue
      </h1>
      <p className="mt-1.5 text-sm text-gallery-muted">
        Add your stage to StageBook so local and touring artists can discover and book shows with
        you.
      </p>

      <div className="mt-7">
        {isLoading ? (
          <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
        ) : !user ? (
          <AuthGateBanner actionLabel="list a new venue" />
        ) : (
          <VenueForm submitLabel="Publish Venue" onSubmit={handleCreate} />
        )}
      </div>
    </div>
  );
}
