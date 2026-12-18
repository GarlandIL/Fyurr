"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

interface AuthGateBannerProps {
  actionLabel: string;
}

export function AuthGateBanner({ actionLabel }: AuthGateBannerProps) {
  const { demoLogin } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleDemo = async () => {
    try {
      setLoading(true);
      await demoLogin();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border border-gallery-border bg-white p-6 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-widest text-gallery-muted">
        Sign in required
      </p>
      <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-gallery-ink">
        Sign in to {actionLabel}
      </h2>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-gallery-muted">
        Sign in with your account or enter using the pre-seeded demo session to test creating,
        editing, and booking right away.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/login"
          className="bg-gallery-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-gallery-accentHover"
        >
          Sign in or Register
        </Link>
        <button
          type="button"
          onClick={handleDemo}
          disabled={loading}
          className="border border-gallery-border bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-gallery-ink transition hover:border-gallery-ink disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Continue with Demo Account"}
        </button>
      </div>
    </div>
  );
}
