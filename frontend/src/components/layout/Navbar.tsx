"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const NAV_ITEMS = [
  { href: "/shows", label: "Shows" },
  { href: "/venues", label: "Venues" },
  { href: "/artists", label: "Artists" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 0);
      } else if (e.key === "Escape" && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    router.push(trimmed ? `/venues?q=${encodeURIComponent(trimmed)}` : "/venues");
  };

  const displayName = user ? user.name.replace(/\s*\(Demo\)\s*$/i, "") : "";

  return (
    <header className="sticky top-0 z-40 border-b border-gallery-border bg-gallery-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left-Anchored Gallery Index: Brand + Hairline + Primary Links */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-gallery-ink sm:text-[15px]"
          >
            StageBook
          </Link>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-gallery-border md:block"
          />

          <nav
            className="hidden h-16 items-center gap-6 md:flex"
            aria-label="Primary navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/shows"
                  ? pathname === "/shows"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex h-full items-center text-sm transition-colors ${
                    active
                      ? "font-semibold text-gallery-ink"
                      : "text-gallery-muted hover:text-gallery-ink"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-gallery-ink"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Wide Gallery Negative Space in the Middle */}

        {/* Right Action Rail */}
        <div className="hidden items-center gap-5 md:flex">
          {searchOpen ? (
            <form onSubmit={handleSearch} className="flex items-center">
              <input
                ref={searchInputRef}
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onBlur={() => {
                  if (!query.trim()) setSearchOpen(false);
                }}
                placeholder="Search city or room..."
                aria-label="Search venues"
                className="w-48 border-b border-gallery-ink bg-transparent py-1 text-sm text-gallery-ink placeholder:text-gallery-muted focus:outline-none focus:ring-0"
              />
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="text-sm text-gallery-muted transition hover:text-gallery-ink"
            >
              Search
            </button>
          )}

          <span aria-hidden="true" className="h-3.5 w-px bg-gallery-border" />

          <Link
            href="/shows/new"
            className={`text-sm transition ${
              pathname === "/shows/new"
                ? "font-semibold text-gallery-ink"
                : "text-gallery-muted hover:text-gallery-ink"
            }`}
          >
            Book a Show
          </Link>

          <span aria-hidden="true" className="h-3.5 w-px bg-gallery-border" />

          {user ? (
            <div className="flex items-center gap-3.5">
              <span className="max-w-[140px] truncate text-sm font-medium text-gallery-ink">
                {displayName}
              </span>
              <button
                type="button"
                onClick={logout}
                className="text-xs font-semibold uppercase tracking-wider text-gallery-muted transition hover:text-gallery-ink"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="text-sm font-semibold text-gallery-ink transition hover:opacity-65"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="border border-gallery-border bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-gallery-ink md:hidden"
        >
          {mobileOpen ? "Close" : "Menu"}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-gallery-border bg-white px-4 pb-6 pt-4 md:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search venues or cities..."
              aria-label="Search venues"
              className="w-full border border-gallery-border bg-gallery-bg px-3 py-2 text-sm text-gallery-ink placeholder:text-gallery-muted"
            />
          </form>

          <nav className="flex flex-col divide-y divide-gallery-border" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-3 text-sm ${
                    active ? "font-semibold text-gallery-ink" : "text-gallery-muted"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/shows/new"
              onClick={() => setMobileOpen(false)}
              className="py-3 text-sm text-gallery-muted"
            >
              Book a Show
            </Link>
          </nav>

          <div className="mt-4 border-t border-gallery-border pt-4">
            {user ? (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gallery-ink">{displayName}</span>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="text-xs font-semibold uppercase tracking-wider text-gallery-muted"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block w-full bg-gallery-ink py-2.5 text-center text-sm font-medium text-white"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
