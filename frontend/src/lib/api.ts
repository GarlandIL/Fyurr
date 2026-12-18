import type {
  ApiErrorPayload,
  ArtistDetail,
  ArtistsListResponse,
  ArtistSummary,
  AuthResponse,
  DashboardResponse,
  ShowItem,
  ShowsListResponse,
  User,
  VenueDetail,
  VenuesListResponse,
  VenueSummary,
} from "@/types";
import type { ArtistFormValues, ShowFormValues, VenueFormValues } from "@/lib/validators";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000/api/v1";

const TOKEN_KEY = "stagebook_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: Record<string, string>;
  conflictShow?: ShowItem;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message || "Request failed");
    this.name = "ApiError";
    this.status = status;
    this.code = payload.error || "api_error";
    this.details = payload.details;
    this.conflictShow = payload.conflict_show;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  const text = await res.text();
  const parsed = text ? JSON.parse(text) : {};

  if (!res.ok) {
    throw new ApiError(res.status, {
      error: parsed.error || "request_failed",
      message: parsed.message || `Request failed with status ${res.status}`,
      details: parsed.details,
      conflict_show: parsed.conflict_show,
    });
  }

  return parsed as T;
}

function buildQuery(params: Record<string, string | number | boolean | undefined | null>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      sp.set(k, String(v));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export const api = {
  // Dashboard
  getDashboard: () => request<DashboardResponse>("/dashboard"),

  // Auth
  login: (email: string, password: string) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  demoLogin: () =>
    request<AuthResponse>("/auth/demo", {
      method: "POST",
    }),
  getMe: () => request<{ user: User }>("/auth/me"),

  // Venues
  listVenues: (params: {
    q?: string;
    genre?: string;
    seeking?: string;
    sort?: string;
    page?: number;
    per_page?: number;
  } = {}) => request<VenuesListResponse>(`/venues${buildQuery(params)}`),

  getVenue: (id: number | string) => request<{ venue: VenueDetail }>(`/venues/${id}`),

  createVenue: (data: VenueFormValues) =>
    request<{ venue: VenueSummary }>("/venues", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateVenue: (id: number | string, data: Partial<VenueFormValues>) =>
    request<{ venue: VenueSummary }>(`/venues/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteVenue: (id: number | string) =>
    request<{ deleted: boolean; id: number }>(`/venues/${id}`, {
      method: "DELETE",
    }),

  // Artists
  listArtists: (params: {
    q?: string;
    genre?: string;
    seeking?: string;
    sort?: string;
    page?: number;
    per_page?: number;
  } = {}) => request<ArtistsListResponse>(`/artists${buildQuery(params)}`),

  getArtist: (id: number | string) => request<{ artist: ArtistDetail }>(`/artists/${id}`),

  createArtist: (data: ArtistFormValues) =>
    request<{ artist: ArtistSummary }>("/artists", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateArtist: (id: number | string, data: Partial<ArtistFormValues>) =>
    request<{ artist: ArtistSummary }>(`/artists/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteArtist: (id: number | string) =>
    request<{ deleted: boolean; id: number }>(`/artists/${id}`, {
      method: "DELETE",
    }),

  // Shows
  listShows: (params: {
    status?: "upcoming" | "past" | "all";
    q?: string;
    page?: number;
    per_page?: number;
  } = {}) => request<ShowsListResponse>(`/shows${buildQuery(params)}`),

  createShow: (data: ShowFormValues) =>
    request<{ show: ShowItem }>("/shows", {
      method: "POST",
      body: JSON.stringify({
        ...data,
        start_time: new Date(data.start_time).toISOString(),
      }),
    }),

  deleteShow: (id: number | string) =>
    request<{ deleted: boolean; id: number }>(`/shows/${id}`, {
      method: "DELETE",
    }),
};
