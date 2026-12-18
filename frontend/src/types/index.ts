export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "demo" | string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface Pagination {
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export interface VenueSummary {
  id: number;
  name: string;
  genres: string[];
  address: string;
  city: string;
  state: string;
  phone: string | null;
  image_link: string | null;
  website_link: string | null;
  facebook_link: string | null;
  seeking_talent: boolean;
  seeking_description: string | null;
  owner_id: number | null;
  upcoming_shows_count: number;
  created_at: string;
  updated_at: string;
}

export interface VenueShowItem {
  id: number;
  artist_id: number;
  artist_name: string;
  artist_image_link: string | null;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  notes: string | null;
}

export interface VenueDetail extends VenueSummary {
  upcoming_shows: VenueShowItem[];
  past_shows: VenueShowItem[];
  past_shows_count: number;
}

export interface VenueAreaGroup {
  city: string;
  state: string;
  venues: VenueSummary[];
}

export interface VenuesListResponse {
  items: VenueSummary[];
  areas: VenueAreaGroup[];
  available_cities: string[];
  pagination: Pagination;
}

export interface ArtistSummary {
  id: number;
  name: string;
  genres: string[];
  city: string;
  state: string;
  phone: string | null;
  image_link: string | null;
  website_link: string | null;
  facebook_link: string | null;
  seeking_venue: boolean;
  seeking_description: string | null;
  owner_id: number | null;
  upcoming_shows_count: number;
  created_at: string;
  updated_at: string;
}

export interface ArtistShowItem {
  id: number;
  venue_id: number;
  venue_name: string;
  venue_image_link: string | null;
  venue_city: string;
  venue_state: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  notes: string | null;
}

export interface ArtistDetail extends ArtistSummary {
  upcoming_shows: ArtistShowItem[];
  past_shows: ArtistShowItem[];
  past_shows_count: number;
}

export interface ArtistsListResponse {
  items: ArtistSummary[];
  available_cities: string[];
  pagination: Pagination;
}

export interface ShowItem {
  id: number;
  artist_id: number;
  artist_name: string;
  artist_image_link: string | null;
  venue_id: number;
  venue_name: string;
  venue_image_link: string | null;
  venue_city: string;
  venue_state: string;
  owner_id: number | null;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  notes: string | null;
  created_at: string;
}

export interface ShowsListResponse {
  items: ShowItem[];
  pagination: Pagination;
}

export interface DashboardResponse {
  stats: {
    total_venues: number;
    total_artists: number;
    upcoming_shows: number;
    cities: number;
    venues_seeking_talent: number;
    artists_seeking_venues: number;
  };
  recent_venues: VenueSummary[];
  recent_artists: ArtistSummary[];
  upcoming_shows: ShowItem[];
}

export interface ApiErrorPayload {
  error: string;
  message: string;
  details?: Record<string, string>;
  conflict_show?: ShowItem;
}
