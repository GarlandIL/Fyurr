"use client";

import React from "react";
import { GENRES } from "@/lib/constants";

interface GenrePickerProps {
  value: string[];
  onChange: (next: string[]) => void;
  error?: string;
}

export function GenrePicker({ value, onChange, error }: GenrePickerProps) {
  const toggle = (genre: string) => {
    if (value.includes(genre)) {
      onChange(value.filter((g) => g !== genre));
    } else {
      onChange([...value, genre]);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Music genres">
        {GENRES.map((genre) => {
          const selected = value.includes(genre);
          return (
            <button
              key={genre}
              type="button"
              onClick={() => toggle(genre)}
              aria-pressed={selected}
              className={`border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${selected
                  ? "border-gallery-ink bg-gallery-ink text-white"
                  : "border-gallery-border bg-white text-gallery-muted hover:border-gallery-ink hover:text-gallery-ink"
                }`}
            >
              {genre}
            </button>
          );
        })}
      </div>
      {error && (
        <p className="mt-2 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
