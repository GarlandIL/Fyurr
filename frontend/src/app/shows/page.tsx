"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { ShowCard } from "@/components/shows/ShowCard";
import { CardGridSkeleton, EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { ShowItem } from "@/types";

function ShowsListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const statusParam = (searchParams.get("status") as "upcoming" | "past" | "all") || "upcoming";
  const qParam = searchParams.get("q") || "";

  const [searchInput, setSearchInput] = useState(qParam);
  const [targetShow, setTargetShow] = useState<ShowItem | null>(null);
  const [cancelling, setCancelling] = useState(false);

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
    router.replace(qs ? `/shows?${qs}` : "/shows", { scroll: false });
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
    queryKey: ["shows", { status: statusParam, q: qParam }],
    queryFn: () =>
      api.listShows({
        status: statusParam,
        q: qParam || undefined,
        per_page: 50,
      }),
  });

  const handleConfirmCancel = async () => {
    if (!targetShow) return;
    try {
      setCancelling(true);
      await api.deleteShow(targetShow.id);
      await queryClient.invalidateQueries({ queryKey: ["shows"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      toast.success("Show booking cancelled");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not cancel show");
    } finally {
      setCancelling(false);
      setTargetShow(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-gallery-ink sm:text-4xl">
            Live Shows
          </h1>
          <p className="mt-1 text-sm text-gallery-muted">
            Upcoming concerts and past bookings across all StageBook venues.
          </p>
        </div>
        <Link
          href="/shows/new"
          className="rounded-full bg-gallery-accent px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-gallery-accentHover"
        >
          Book a Show
        </Link>
      </div>

      <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-gallery-border bg-white p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex rounded-xl bg-gallery-subtle p-1" role="tablist">
          {(["upcoming", "past", "all"] as const).map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={statusParam === status}
              onClick={() => updateParams({ status: status === "upcoming" ? "" : status })}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition ${
                statusParam === status
                  ? "bg-white text-gallery-ink shadow-sm"
                  : "text-gallery-muted hover:text-gallery-ink"
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Filter by artist, venue, or city..."
          aria-label="Filter shows"
          className="w-full rounded-xl border border-gallery-border bg-gallery-bg px-3.5 py-2.5 text-sm text-gallery-ink placeholder:text-gallery-faint focus:border-gallery-accent focus:bg-white sm:max-w-xs"
        />
      </div>

      <div className="mt-8">
        {isLoading ? (
          <CardGridSkeleton count={6} />
        ) : !data || data.items.length === 0 ? (
          <EmptyState
            title={`No ${statusParam} shows found`}
            description="Schedule a new show to connect an artist and venue on StageBook."
            actionLabel="Book a Show"
            actionHref="/shows/new"
            onReset={
              qParam
                ? () => {
                    setSearchInput("");
                    updateParams({ q: "" });
                  }
                : undefined
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((show) => (
              <ShowCard
                key={show.id}
                show={show}
                canCancel={Boolean(user && (show.owner_id === null || show.owner_id === user.id))}
                onCancel={setTargetShow}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(targetShow)}
        title="Cancel this show booking?"
        description={
          targetShow
            ? `Remove ${targetShow.artist_name} at ${targetShow.venue_name} from the live schedule?`
            : ""
        }
        confirmLabel="Cancel Show"
        isLoading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setTargetShow(null)}
      />
    </div>
  );
}

export default function ShowsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <CardGridSkeleton count={6} />
        </div>
      }
    >
      <ShowsListContent />
    </Suspense>
  );
}
