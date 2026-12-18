import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShowBookingForm } from "@/components/shows/ShowBookingForm";
import { ApiError } from "@/lib/api";
import type { ArtistSummary, VenueSummary } from "@/types";

const artists: ArtistSummary[] = [
  {
    id: 1,
    name: "Midnight Brass Collective",
    genres: ["Jazz"],
    city: "San Francisco",
    state: "CA",
    phone: null,
    image_link: null,
    website_link: null,
    facebook_link: null,
    seeking_venue: true,
    seeking_description: null,
    owner_id: 1,
    upcoming_shows_count: 1,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
];

const venues: VenueSummary[] = [
  {
    id: 2,
    name: "The Velvet Echo",
    genres: ["Jazz"],
    address: "1015 Folsom St",
    city: "San Francisco",
    state: "CA",
    phone: null,
    image_link: null,
    website_link: null,
    facebook_link: null,
    seeking_talent: true,
    seeking_description: null,
    owner_id: 1,
    upcoming_shows_count: 1,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
];

describe("ShowBookingForm", () => {
  it("surfaces 409 double-booking conflict banner from API", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(
      new ApiError(409, {
        error: "booking_conflict",
        message: "Midnight Brass Collective is already booked at The Velvet Echo during this time.",
      })
    );

    render(<ShowBookingForm artists={artists} venues={venues} onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: /confirm & book show/i }));

    expect(await screen.findByText(/schedule conflict detected/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Midnight Brass Collective is already booked at The Velvet Echo/i)
    ).toBeInTheDocument();
  });
});
