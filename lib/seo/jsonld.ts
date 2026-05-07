import { Apartment, District } from "../types";
import {
  SITE_NAME,
  SITE_TAGLINE,
  SITE_DESCRIPTION,
  getSiteUrl,
} from "./siteConfig";
import { pickHero } from "../utils/image";
import { formatTypeLabel } from "../utils/format";

// ============================================================
// Brand / site-wide
// ============================================================

/**
 * RealEstateAgent + LocalBusiness merge.
 * Google chấp nhận multi-typed entity.
 */
export function organizationJsonLd() {
  const phone =
    process.env.NEXT_PUBLIC_HOTLINE || process.env.NEXT_PUBLIC_ZALO_PHONE || "";
  const email = process.env.NEXT_PUBLIC_EMAIL || "";
  const address = process.env.NEXT_PUBLIC_ADDRESS || "";
  const base = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": ["RealEstateAgent", "LocalBusiness"],
    "@id": `${base}/#organization`,
    name: SITE_NAME,
    url: base,
    description: SITE_DESCRIPTION,
    slogan: SITE_TAGLINE,
    logo: {
      "@type": "ImageObject",
      url: `${base}/favicon.svg`,
      width: 512,
      height: 512,
    },
    image: `${base}/og-default.jpg`,
    priceRange: "10.000.000₫ — 200.000.000₫ / tháng",
    areaServed: [
      { "@type": "City", name: "Thành phố Hồ Chí Minh" },
      { "@type": "Country", name: "Việt Nam" },
    ],
    sameAs: [],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "08:00",
        closes: "21:00",
      },
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: phone,
        email: email || undefined,
        areaServed: "VN",
        availableLanguage: ["Vietnamese", "English"],
      },
    ],
    address: address
      ? {
          "@type": "PostalAddress",
          streetAddress: address,
          addressLocality: "Hồ Chí Minh",
          addressRegion: "TP.HCM",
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
    "@id": `${base}/#website`,
    name: SITE_NAME,
    url: base,
    description: SITE_DESCRIPTION,
    inLanguage: "vi-VN",
    publisher: { "@id": `${base}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${base}/can-ho?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

// ============================================================
// Apartment / district / list
// ============================================================

export function apartmentJsonLd(a: Apartment) {
  const base = getSiteUrl();
  const img = pickHero(a.hero_image, a.images);
  return {
    "@context": "https://schema.org",
    "@type": "Apartment",
    "@id": `${base}/can-ho/${a.slug}#apartment`,
    name: a.name,
    description: a.short_description || a.description || a.name,
    image: a.images && a.images.length ? a.images.slice(0, 6) : [img],
    url: `${base}/can-ho/${a.slug}`,
    floorSize: a.area_m2
      ? { "@type": "QuantitativeValue", value: a.area_m2, unitCode: "MTK" }
      : undefined,
    numberOfRooms: a.bedrooms,
    numberOfBathroomsTotal: a.bathrooms,
    occupancy: { "@type": "QuantitativeValue", value: Math.max(1, a.bedrooms * 2) },
    yearBuilt: undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: a.address || a.building || a.district_name,
      addressLocality: a.district_name,
      addressRegion: "TP.HCM",
      addressCountry: "VN",
    },
    offers: {
      "@type": "Offer",
      "@id": `${base}/can-ho/${a.slug}#offer`,
      price: a.price_monthly,
      priceCurrency: "VND",
      availability:
        a.status === "available"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      priceValidUntil: a.available_from || undefined,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: a.price_monthly,
        priceCurrency: "VND",
        unitCode: "MON",
        unitText: "MONTH",
      },
      seller: { "@id": `${base}/#organization` },
      url: `${base}/can-ho/${a.slug}`,
    },
    amenityFeature: (a.amenities || []).map((name) => ({
      "@type": "LocationFeatureSpecification",
      name,
      value: true,
    })),
    additionalType: formatTypeLabel(a.type),
  };
}

/**
 * `Place` schema cho khu vực — giúp Google hiểu từng URL khu vực
 * như là một địa điểm địa lý có hệ thống căn hộ riêng.
 */
export function placeJsonLd(d: District, apartmentCount: number) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Place",
    name: d.name,
    description:
      d.description ||
      `Khu vực ${d.name} — ${apartmentCount} căn hộ cho thuê.`,
    image: d.image || undefined,
    url: `${base}/khu-vuc/${d.slug}`,
    containedInPlace: {
      "@type": "City",
      name: d.city || "Hồ Chí Minh",
    },
  };
}

/**
 * `ItemList` cho các trang danh sách (homepage, /can-ho, /khu-vuc/[slug]).
 * Giúp Google hiểu thứ tự ưu tiên & rich snippet danh sách.
 */
export function apartmentListJsonLd(
  apartments: Apartment[],
  listUrl: string,
  listName: string
) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: listName,
    url: listUrl,
    numberOfItems: apartments.length,
    itemListElement: apartments.slice(0, 30).map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${base}/can-ho/${a.slug}`,
      name: a.name,
    })),
  };
}

// ============================================================
// Breadcrumb
// ============================================================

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

// ============================================================
// FAQ / About / Contact
// ============================================================

export function faqJsonLd(items: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

export function aboutPageJsonLd() {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: `${base}/ve-chung-toi`,
    name: `Về ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    primaryImageOfPage: `${base}/og-default.jpg`,
    isPartOf: { "@id": `${base}/#website` },
    about: { "@id": `${base}/#organization` },
  };
}

export function contactPageJsonLd() {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    url: `${base}/lien-he`,
    name: `Liên hệ ${SITE_NAME}`,
    description: `Liên hệ ${SITE_NAME} để được tư vấn căn hộ chung cư cho thuê tại TP.HCM.`,
    isPartOf: { "@id": `${base}/#website` },
    about: { "@id": `${base}/#organization` },
  };
}

/**
 * `CollectionPage` cho /can-ho — giúp phân biệt với chi tiết.
 */
export function collectionPageJsonLd(
  url: string,
  name: string,
  description: string
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url,
    name,
    description,
    isPartOf: { "@id": `${getSiteUrl()}/#website` },
  };
}
