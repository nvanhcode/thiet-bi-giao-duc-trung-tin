import type { SiteInfo } from "@/types/site-info";

/** Tên miền chính thức, dùng khi build production mà chưa đặt NEXT_PUBLIC_SITE_URL. */
export const PRODUCTION_SITE_URL = "https://www.dochoiphucanminh.com";

/**
 * Tên miền của website, dùng cho canonical, sitemap, Open Graph và JSON-LD.
 * Ưu tiên NEXT_PUBLIC_SITE_URL; production không bao giờ rơi về localhost.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production" ? PRODUCTION_SITE_URL : "http://localhost:3000")
).replace(/\/+$/, "");

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** Bỏ thẻ HTML, gộp khoảng trắng và cắt gọn cho meta description (~160 ký tự). */
export function toMetaDescription(input?: string | null, max = 160): string {
  const text = (input || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function siteBrand(siteInfo: SiteInfo): string {
  return siteInfo.siteName || "PHÚC AN MINH";
}

/** Chuỗi JSON an toàn để nhúng trong <script type="application/ld+json">. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function organizationJsonLd(siteInfo: SiteInfo) {
  const sameAs = [siteInfo.facebookUrl, siteInfo.youtubeUrl, siteInfo.tiktokUrl, siteInfo.pinterestUrl].filter(
    (u): u is string => !!u && /^https?:\/\//.test(u)
  );
  const legalName = siteInfo.copyrightText?.match(/(CÔNG TY[^-–]+?)(?:\s*[-–]\s*MST|\.|$)/i)?.[1]?.trim();

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#organization`,
    name: siteBrand(siteInfo),
    ...(legalName ? { legalName } : {}),
    description: siteInfo.siteSubName,
    url: SITE_URL,
    ...(siteInfo.logoUrl ? { logo: absoluteUrl(siteInfo.logoUrl), image: absoluteUrl(siteInfo.logoUrl) } : {}),
    ...(siteInfo.hotline ? { telephone: siteInfo.hotline.replace(/\s+/g, "") } : {}),
    ...(siteInfo.email ? { email: siteInfo.email } : {}),
    ...(siteInfo.mst ? { taxID: siteInfo.mst } : {}),
    ...(siteInfo.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: siteInfo.address,
            addressCountry: "VN",
          },
        }
      : {}),
    areaServed: "VN",
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteJsonLd(siteInfo: SiteInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: siteBrand(siteInfo),
    url: SITE_URL,
    inLanguage: "vi-VN",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/tim-kiem?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}
