import type { MetadataRoute } from "next";
import { getAllApartmentSlugs, getAllDistrictSlugs } from "@/lib/data";
import { getSiteUrl } from "@/lib/seo/siteConfig";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date().toISOString();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${base}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${base}/can-ho`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${base}/dich-vu`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/ve-chung-toi`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${base}/lien-he`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const [districts, apartments] = await Promise.all([
    getAllDistrictSlugs().catch(() => []),
    getAllApartmentSlugs().catch(() => []),
  ]);

  const districtPages: MetadataRoute.Sitemap = districts.map((d) => ({
    url: `${base}/khu-vuc/${d.slug}`,
    lastModified: d.updated_at || now,
    changeFrequency: "weekly",
    priority: 0.85,
    images: d.image ? [d.image] : undefined,
  }));

  const apartmentPages: MetadataRoute.Sitemap = apartments.map((a) => ({
    url: `${base}/can-ho/${a.slug}`,
    lastModified: a.updated_at || now,
    changeFrequency: "weekly",
    priority: 0.8,
    images: a.hero_image ? [a.hero_image] : undefined,
  }));

  return [...staticPages, ...districtPages, ...apartmentPages];
}
