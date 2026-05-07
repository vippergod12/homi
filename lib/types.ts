export type ApartmentType =
  | "studio"
  | "1pn"
  | "2pn"
  | "3pn"
  | "duplex"
  | "penthouse"
  | "officetel";

export type FurnishedLevel = "full" | "basic" | "empty";

export type ApartmentStatus = "available" | "rented" | "maintenance";

export interface District {
  id: number;
  slug: string;
  name: string;
  city: string;
  description: string | null;
  image: string | null;
  sort_order: number;
  apartment_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Apartment {
  id: number;
  slug: string;
  name: string;
  district_id: number;
  district_slug?: string;
  district_name?: string;

  type: ApartmentType;
  building: string | null;
  address: string | null;

  area_m2: number | null;
  bedrooms: number;
  bathrooms: number;
  floor: number | null;
  furnished: FurnishedLevel;

  price_monthly: number;
  deposit_months: number;
  service_fee: number;
  electricity_rate: number;
  water_rate: number;
  min_lease_months: number;

  amenities: string[];
  description: string | null;
  short_description: string | null;

  hero_image: string | null;
  images: string[];

  status: ApartmentStatus;
  is_featured: boolean;
  /** Vị trí trong danh sách "Tiêu biểu" trên homepage. NULL = không hiển thị. */
  featured_order: number | null;
  is_hero: boolean;

  views: number;
  available_from: string | null;

  contact_phone: string | null;

  created_at?: string;
  updated_at?: string;
}

export interface AdminUser {
  id: number;
  username: string;
}

// Contact / yêu cầu tư vấn từ form public
export type ContactStatus = "new" | "read" | "replied" | "archived";

export interface ContactSubmission {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  budget: string | null;
  type: string | null;
  district: string | null;
  note: string | null;
  status: ContactStatus;
  ip: string | null;
  user_agent: string | null;
  source: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactFilter {
  status?: ContactStatus | "";
  q?: string;
  limit?: number;
}

export interface ApartmentFilter {
  district?: string | number;
  type?: ApartmentType | string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "area_desc";
  status?: ApartmentStatus;
  limit?: number;
}
