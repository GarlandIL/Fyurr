export const GENRES = [
  "Alternative",
  "Blues",
  "Classical",
  "Country",
  "Electronic",
  "Folk",
  "Funk",
  "Heavy Metal",
  "Hip-Hop",
  "Indie",
  "Instrumental",
  "Jazz",
  "Musical Theatre",
  "Pop",
  "Punk",
  "R&B",
  "Reggae",
  "Rock n Roll",
  "Soul",
  "Other",
] as const;

export const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "DC", "FL",
  "GA", "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME",
  "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH",
  "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI",
  "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI",
  "WY",
] as const;

export function formatShowDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatShortDate(isoString: string): { month: string; day: string; time: string } {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return { month: "TBD", day: "--", time: "" };
  }
  return {
    month: new Intl.DateTimeFormat("en-US", { month: "short" }).format(date).toUpperCase(),
    day: new Intl.DateTimeFormat("en-US", { day: "2-digit" }).format(date),
    time: new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(date),
  };
}
