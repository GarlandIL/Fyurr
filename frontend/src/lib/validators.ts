import { z } from "zod";

const phoneRegex = /^\d{3}-\d{3}-\d{4}$/;
const urlRegex = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

const optionalUrl = z
  .string()
  .trim()
  .refine((val) => val === "" || urlRegex.test(val), {
    message: "Must be a valid http:// or https:// URL",
  });

const optionalPhone = z
  .string()
  .trim()
  .refine((val) => val === "" || phoneRegex.test(val), {
    message: "Phone must follow format xxx-xxx-xxxx",
  });

export const venueFormSchema = z.object({
  name: z.string().trim().min(2, "Venue name must be at least 2 characters").max(120),
  city: z.string().trim().min(2, "City is required").max(120),
  state: z.string().trim().length(2, "Select a 2-letter state"),
  address: z.string().trim().min(3, "Street address is required").max(200),
  phone: optionalPhone,
  genres: z.array(z.string()).min(1, "Select at least one genre"),
  image_link: optionalUrl,
  website_link: optionalUrl,
  facebook_link: optionalUrl,
  seeking_talent: z.boolean(),
  seeking_description: z.string().trim().max(500, "Maximum 500 characters"),
});

export type VenueFormValues = z.infer<typeof venueFormSchema>;

export const artistFormSchema = z.object({
  name: z.string().trim().min(2, "Artist name must be at least 2 characters").max(120),
  city: z.string().trim().min(2, "City is required").max(120),
  state: z.string().trim().length(2, "Select a 2-letter state"),
  phone: optionalPhone,
  genres: z.array(z.string()).min(1, "Select at least one genre"),
  image_link: optionalUrl,
  website_link: optionalUrl,
  facebook_link: optionalUrl,
  seeking_venue: z.boolean(),
  seeking_description: z.string().trim().max(500, "Maximum 500 characters"),
});

export type ArtistFormValues = z.infer<typeof artistFormSchema>;

export const showFormSchema = z.object({
  artist_id: z.coerce.number().int().positive("Select an artist"),
  venue_id: z.coerce.number().int().positive("Select a venue"),
  start_time: z.string().min(1, "Select a date and time"),
  duration_minutes: z.coerce
    .number()
    .int()
    .min(30, "Minimum duration is 30 minutes")
    .max(360, "Maximum duration is 360 minutes"),
  notes: z.string().trim().max(300, "Maximum 300 characters"),
});

export type ShowFormValues = z.infer<typeof showFormSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;
