import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GenrePicker } from "@/components/ui/GenrePicker";
import { VenueCard } from "@/components/venues/VenueCard";
import { venueFormSchema } from "@/lib/validators";
import type { VenueSummary } from "@/types";

describe("GenrePicker", () => {
  it("toggles genres cleanly and reflects aria-pressed state", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<GenrePicker value={["Jazz"]} onChange={handleChange} />);

    const jazzBtn = screen.getByRole("button", { name: "Jazz" });
    const indieBtn = screen.getByRole("button", { name: "Indie" });

    expect(jazzBtn).toHaveAttribute("aria-pressed", "true");
    expect(indieBtn).toHaveAttribute("aria-pressed", "false");

    await user.click(indieBtn);
    expect(handleChange).toHaveBeenCalledWith(["Jazz", "Indie"]);

    await user.click(jazzBtn);
    expect(handleChange).toHaveBeenCalledWith([]);
  });

  it("displays validation error with alert role", () => {
    render(<GenrePicker value={[]} onChange={() => {}} error="Select at least one genre" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Select at least one genre");
  });
});

describe("VenueCard", () => {
  const sampleVenue: VenueSummary = {
    id: 42,
    name: "The Velvet Echo",
    genres: ["Jazz", "Soul"],
    address: "1015 Folsom Street",
    city: "San Francisco",
    state: "CA",
    phone: "415-555-0142",
    image_link: null,
    website_link: "https://velvetecho.example.com",
    facebook_link: null,
    seeking_talent: true,
    seeking_description: "Booking jazz quartets",
    owner_id: 1,
    upcoming_shows_count: 3,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };

  it("renders venue details, seeking badge, upcoming count, and detail link", () => {
    render(<VenueCard venue={sampleVenue} />);

    expect(screen.getByRole("heading", { name: "The Velvet Echo" })).toBeInTheDocument();
    expect(screen.getByText("San Francisco, CA")).toBeInTheDocument();
    expect(screen.getByText("Seeking Talent")).toBeInTheDocument();
    expect(screen.getByText("3 upcoming")).toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/venues/42");
  });
});

describe("venueFormSchema", () => {
  it("rejects malformed phone numbers and empty genres", () => {
    const result = venueFormSchema.safeParse({
      name: "Blue Note",
      city: "New York",
      state: "NY",
      address: "131 W 3rd St",
      phone: "12345",
      genres: [],
      image_link: "",
      website_link: "not-a-url",
      facebook_link: "",
      seeking_talent: false,
      seeking_description: "",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0]);
      expect(fields).toContain("phone");
      expect(fields).toContain("genres");
      expect(fields).toContain("website_link");
    }
  });
});
