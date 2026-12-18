"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { US_STATES } from "@/lib/constants";
import { venueFormSchema, type VenueFormValues } from "@/lib/validators";
import { GenrePicker } from "@/components/ui/GenrePicker";
import { ApiError } from "@/lib/api";

interface VenueFormProps {
  defaultValues?: Partial<VenueFormValues>;
  submitLabel: string;
  onSubmit: (values: VenueFormValues) => Promise<void>;
}

const INPUT_CLASS =
  "w-full rounded-xl border border-gallery-border bg-white px-3.5 py-2.5 text-sm text-gallery-ink placeholder:text-gallery-faint transition focus:border-gallery-accent";

export function VenueForm({ defaultValues, submitLabel, onSubmit }: VenueFormProps) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<VenueFormValues>({
    resolver: zodResolver(venueFormSchema),
    defaultValues: {
      name: "",
      city: "",
      state: "CA",
      address: "",
      phone: "",
      genres: [],
      image_link: "",
      website_link: "",
      facebook_link: "",
      seeking_talent: false,
      seeking_description: "",
      ...defaultValues,
    },
  });

  const seekingTalent = watch("seeking_talent");

  const submitHandler = async (values: VenueFormValues) => {
    try {
      await onSubmit(values);
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        Object.entries(err.details).forEach(([field, message]) => {
          setError(field as keyof VenueFormValues, { message });
        });
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(submitHandler)}
      noValidate
      className="space-y-6 rounded-2xl border border-gallery-border bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="venue-name" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            Venue Name *
          </label>
          <input
            id="venue-name"
            type="text"
            placeholder="e.g., The Velvet Echo"
            aria-invalid={Boolean(errors.name)}
            className={INPUT_CLASS}
            {...register("name")}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="venue-city" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            City *
          </label>
          <input
            id="venue-city"
            type="text"
            placeholder="San Francisco"
            aria-invalid={Boolean(errors.city)}
            className={INPUT_CLASS}
            {...register("city")}
          />
          {errors.city && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.city.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="venue-state" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            State *
          </label>
          <select id="venue-state" className={INPUT_CLASS} {...register("state")}>
            {US_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          {errors.state && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.state.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="venue-address" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            Street Address *
          </label>
          <input
            id="venue-address"
            type="text"
            placeholder="1015 Folsom Street"
            aria-invalid={Boolean(errors.address)}
            className={INPUT_CLASS}
            {...register("address")}
          />
          {errors.address && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.address.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="venue-phone" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            Phone
          </label>
          <input
            id="venue-phone"
            type="tel"
            placeholder="415-555-0142"
            aria-invalid={Boolean(errors.phone)}
            className={INPUT_CLASS}
            {...register("phone")}
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="venue-image" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            Cover Image URL
          </label>
          <input
            id="venue-image"
            type="url"
            placeholder="https://images.unsplash.com/..."
            aria-invalid={Boolean(errors.image_link)}
            className={INPUT_CLASS}
            {...register("image_link")}
          />
          {errors.image_link && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.image_link.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="venue-website" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            Website URL
          </label>
          <input
            id="venue-website"
            type="url"
            placeholder="https://yourvenue.com"
            aria-invalid={Boolean(errors.website_link)}
            className={INPUT_CLASS}
            {...register("website_link")}
          />
          {errors.website_link && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.website_link.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="venue-facebook" className="mb-1.5 block text-sm font-medium text-gallery-ink">
            Social / Facebook URL
          </label>
          <input
            id="venue-facebook"
            type="url"
            placeholder="https://facebook.com/yourvenue"
            aria-invalid={Boolean(errors.facebook_link)}
            className={INPUT_CLASS}
            {...register("facebook_link")}
          />
          {errors.facebook_link && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.facebook_link.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <span className="mb-2 block text-sm font-medium text-gallery-ink">Genres Hosted *</span>
        <Controller
          name="genres"
          control={control}
          render={({ field }) => (
            <GenrePicker
              value={field.value}
              onChange={field.onChange}
              error={errors.genres?.message}
            />
          )}
        />
      </div>

      <div className="rounded-xl border border-gallery-border bg-gallery-bg p-4">
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="h-4 w-4 accent-gallery-accent"
            {...register("seeking_talent")}
          />
          <span className="text-sm font-medium text-gallery-ink">
            Currently seeking live talent
          </span>
        </label>

        {seekingTalent && (
          <div className="mt-4">
            <label
              htmlFor="venue-seeking-desc"
              className="mb-1.5 block text-xs font-medium text-gallery-muted"
            >
              Booking notes
            </label>
            <textarea
              id="venue-seeking-desc"
              rows={3}
              placeholder="e.g., Booking Thursday-Sunday jazz quartets and acoustic openers..."
              className={INPUT_CLASS}
              {...register("seeking_description")}
            />
            {errors.seeking_description && (
              <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                {errors.seeking_description.message}
              </p>
            )}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-gallery-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-gallery-accent disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
