import React from "react";
import Link from "next/link";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onReset?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onReset,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-gallery-border bg-white px-6 py-16 text-center">
      <h3 className="font-display text-lg font-bold tracking-tight text-gallery-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-gallery-muted">{description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="border border-gallery-border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gallery-ink transition hover:border-gallery-ink"
          >
            Clear filters
          </button>
        )}
        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="bg-gallery-ink px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gallery-accentHover"
          >
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="space-y-3">
          <div className="aspect-[16/10] w-full animate-pulse bg-slate-200" />
          <div className="h-4 w-3/4 animate-pulse bg-slate-200" />
          <div className="h-3.5 w-1/2 animate-pulse bg-slate-200" />
          <div className="h-5 w-24 animate-pulse bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
