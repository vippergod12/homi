import { Apartment } from "../types";
import {
  SITE_NAME,
  SITE_TAGLINE,
  SITE_DESCRIPTION,
  getSiteUrl,
} from "./siteConfig";
import { pickHero } from "../utils/image";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: SITE_NAME,
    url: getSiteUrl(),
    description: SITE_DESCRIPTION,
    slogan: SITE_TAGLINE,
    areaServed: ["TP.HCM", "Hồ Chí Minh", "Vietnam"],
    sameAs: [],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: process.env.NEXT_PUBLIC_HOTLINE || process.env.NEXT_PUBLIC_ZALO_PHONE || "",
      areaServed: "VN",
      availableLanguage: ["Vietnamese", "English"],
    },
    address: process.env.NEXT_PUBLIC_ADDRESS
      ? {
          "@type": "PostalAddress",
          streetAddress: process.env.NEXT_PUBLIC_ADDRESS,
          addressCountry: "VN",
        }
      : undefined,
  };
}

export function websiteJsonLd() {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: base,
    potentialAction: {
      "@type": "SearchAction",
      target: `${base}/can-ho?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function apartmentJsonLd(a: Apartment) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Apartment",
    name: a.name,
    description: a.short_description || a.description || a.name,
    image: pickHero(a.hero_image, a.images),
    url: `${base}/can-ho/${a.slug}`,
    floorSize: a.area_m2
      ? { "@type": "QuantitativeValue", value: a.area_m2, unitCode: "MTK" }
      : undefined,
    numberOfRooms: a.bedrooms,
    numberOfBathroomsTotal: a.bathrooms,
    address: {
      "@type": "PostalAddress",
      streetAddress: a.address || a.building || a.district_name,
      addressLocality: a.district_name,
      addressRegion: "TP.HCM",
      addressCountry: "VN",
    },
    offers: {
      "@type": "Offer",
      price: a.price_monthly,
      priceCurrency: "VND",
      availability:
        a.status === "available"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: a.price_monthly,
        priceCurrency: "VND",
        unitText: "MONTH",
      },
      url: `${base}/can-ho/${a.slug}`,
    },
    amenityFeature: (a.amenities || []).map((name) => ({
      "@type": "LocationFeatureSpecification",
      name,
      value: true,
    })),
  };
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; url: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: it.name,
      item: it.url,
    })),
  };
}
