import "server-only";
import { sql } from "./server/db";
import type { Apartment, ApartmentFilter, District } from "./types";

const APARTMENT_SELECT = `
  a.id, a.slug, a.name,
  a.district_id, d.slug AS district_slug, d.name AS district_name,
  a.type, a.building, a.address,
  a.area_m2, a.bedrooms, a.bathrooms, a.floor, a.furnished,
  a.price_monthly, a.deposit_months, a.service_fee, a.electricity_rate,
  a.water_rate, a.min_lease_months,
  a.amenities, a.description, a.short_description,
  a.hero_image, a.images,
  a.status, a.is_featured, a.featured_order, a.is_hero, a.views, a.available_from,
  a.contact_phone,
  a.created_at, a.updated_at
`;

function mapApartment(row: Record<string, unknown>): Apartment {
  return {
    ...(row as unknown as Apartment),
    amenities: (row.amenities as string[]) || [],
    images: (row.images as string[]) || [],
  };
}

export async function getDistricts(): Promise<District[]> {
  const rows = (await sql.query(
    `SELECT d.*,
       (SELECT COUNT(*)::int FROM apartments a WHERE a.district_id = d.id AND a.status = 'available') AS apartment_count
     FROM districts d
     ORDER BY d.sort_order ASC, d.id ASC`
  )) as Array<District & { apartment_count: number }>;
  return rows;
}

export async function getDistrict(slugOrId: string): Promise<District | null> {
  const isNumeric = /^\d+$/.test(slugOrId);
  const rows = (await sql.query(
    `SELECT d.*,
       (SELECT COUNT(*)::int FROM apartments a WHERE a.district_id = d.id AND a.status = 'available') AS apartment_count
     FROM districts d
     WHERE ${isNumeric ? "d.id = $1" : "d.slug = $1"}
     LIMIT 1`,
    [isNumeric ? Number(slugOrId) : slugOrId]
  )) as District[];
  return rows[0] || null;
}

export async function getApartments(filter: ApartmentFilter = {}): Promise<Apartment[]> {
  const where: string[] = [];
  const params: unknown[] = [];

  if (filter.status) {
    params.push(filter.status);
    where.push(`a.status = $${params.length}`);
  } else {
    where.push(`a.status <> 'maintenance'`);
  }

  if (filter.district !== undefined && filter.district !== "" && filter.district !== "all") {
    if (typeof filter.district === "number" || /^\d+$/.test(String(filter.district))) {
      params.push(Number(filter.district));
      where.push(`a.district_id = $${params.length}`);
    } else {
      params.push(String(filter.district));
      where.push(`d.slug = $${params.length}`);
    }
  }

  if (filter.type && filter.type !== "all") {
    params.push(filter.type);
    where.push(`a.type = $${params.length}`);
  }

  if (filter.bedrooms !== undefined && filter.bedrooms !== null) {
    params.push(filter.bedrooms);
    where.push(`a.bedrooms = $${params.length}`);
  }

  if (filter.minPrice && filter.minPrice > 0) {
    params.push(filter.minPrice);
    where.push(`a.price_monthly >= $${params.length}`);
  }

  if (filter.maxPrice && filter.maxPrice > 0) {
    params.push(filter.maxPrice);
    where.push(`a.price_monthly <= $${params.length}`);
  }

  if (filter.q) {
    params.push(`%${filter.q.trim().toLowerCase()}%`);
    where.push(
      `(LOWER(a.name) LIKE $${params.length} OR LOWER(COALESCE(a.building,'')) LIKE $${params.length} OR LOWER(COALESCE(a.address,'')) LIKE $${params.length})`
    );
  }

  let orderBy = "a.is_featured DESC, a.created_at DESC";
  switch (filter.sort) {
    case "price_asc":
      orderBy = "a.price_monthly ASC, a.created_at DESC";
      break;
    case "price_desc":
      orderBy = "a.price_monthly DESC, a.created_at DESC";
      break;
    case "area_desc":
      orderBy = "a.area_m2 DESC NULLS LAST, a.created_at DESC";
      break;
    case "newest":
      orderBy = "a.created_at DESC";
      break;
  }

  const limit = filter.limit && filter.limit > 0 ? Math.min(filter.limit, 200) : 60;

  const rows = (await sql.query(
    `SELECT ${APARTMENT_SELECT}
     FROM apartments a
     LEFT JOIN districts d ON d.id = a.district_id
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY ${orderBy}
     LIMIT ${limit}`,
    params
  )) as Array<Record<string, unknown>>;
  return rows.map(mapApartment);
}

export async function getApartment(slugOrId: string): Promise<Apartment | null> {
  const isNumeric = /^\d+$/.test(slugOrId);
  const rows = (await sql.query(
    `SELECT ${APARTMENT_SELECT}
     FROM apartments a
     LEFT JOIN districts d ON d.id = a.district_id
     WHERE ${isNumeric ? "a.id = $1" : "a.slug = $1"}
     LIMIT 1`,
    [isNumeric ? Number(slugOrId) : slugOrId]
  )) as Array<Record<string, unknown>>;
  if (!rows[0]) return null;
  return mapApartment(rows[0]);
}

export async function getFeaturedApartments(limit = 6): Promise<Apartment[]> {
  const rows = (await sql.query(
    `SELECT ${APARTMENT_SELECT}
     FROM apartments a
     LEFT JOIN districts d ON d.id = a.district_id
     WHERE a.status = 'available' AND a.is_featured = TRUE
     ORDER BY a.featured_order ASC NULLS LAST, a.updated_at DESC
     LIMIT $1`,
    [limit]
  )) as Array<Record<string, unknown>>;
  return rows.map(mapApartment);
}

/**
 * Lấy toàn bộ căn featured đã sắp xếp — dùng cho trang admin /admin/tieu-bieu.
 * Không giới hạn status để admin vẫn nhìn thấy "Đã có khách" nếu lỡ feature.
 */
export async function getFeaturedApartmentsForAdmin(): Promise<Apartment[]> {
  const rows = (await sql.query(
    `SELECT ${APARTMENT_SELECT}
     FROM apartments a
     LEFT JOIN districts d ON d.id = a.district_id
     WHERE a.is_featured = TRUE
     ORDER BY a.featured_order ASC NULLS LAST, a.updated_at DESC`
  )) as Array<Record<string, unknown>>;
  return rows.map(mapApartment);
}

export async function getHeroApartments(limit = 5): Promise<Apartment[]> {
  const rows = (await sql.query(
    `SELECT ${APARTMENT_SELECT}
     FROM apartments a
     LEFT JOIN districts d ON d.id = a.district_id
     WHERE a.status = 'available' AND a.is_hero = TRUE
     ORDER BY a.updated_at DESC
     LIMIT $1`,
    [limit]
  )) as Array<Record<string, unknown>>;
  return rows.map(mapApartment);
}

export async function getRelatedApartments(
  apartmentId: number,
  districtId: number,
  limit = 4
): Promise<Apartment[]> {
  const rows = (await sql.query(
    `SELECT ${APARTMENT_SELECT}
     FROM apartments a
     LEFT JOIN districts d ON d.id = a.district_id
     WHERE a.status = 'available' AND a.id <> $1
       AND (a.district_id = $2 OR a.is_featured = TRUE)
     ORDER BY (a.district_id = $2) DESC, a.is_featured DESC, a.updated_at DESC
     LIMIT $3`,
    [apartmentId, districtId, limit]
  )) as Array<Record<string, unknown>>;
  return rows.map(mapApartment);
}

export async function getAllApartmentSlugs(): Promise<
  { slug: string; updated_at: string; hero_image: string | null; name: string }[]
> {
  const rows = (await sql.query(
    `SELECT slug, updated_at, hero_image, name FROM apartments
     WHERE status = 'available'
     ORDER BY updated_at DESC LIMIT 1000`
  )) as Array<{
    slug: string;
    updated_at: string;
    hero_image: string | null;
    name: string;
  }>;
  return rows;
}

export async function getAllDistrictSlugs(): Promise<
  { slug: string; updated_at: string; image: string | null; name: string }[]
> {
  const rows = (await sql.query(
    `SELECT slug, updated_at, image, name FROM districts
     ORDER BY sort_order ASC LIMIT 200`
  )) as Array<{
    slug: string;
    updated_at: string;
    image: string | null;
    name: string;
  }>;
  return rows;
}

export async function incrementApartmentViews(id: number) {
  await sql.query(`UPDATE apartments SET views = views + 1 WHERE id = $1`, [id]);
}

export async function getHomeBundle() {
  const [districts, hero, featured, latest] = await Promise.all([
    getDistricts(),
    getHeroApartments(5),
    getFeaturedApartments(8),
    getApartments({ sort: "newest", limit: 8 }),
  ]);
  return { districts, hero, featured, latest };
}
