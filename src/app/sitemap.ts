import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/getProducts";
import { getCategories } from "@/lib/getCategories";
import { getArticles } from "@/lib/getArticles";
import { getProjects } from "@/lib/getProjects";
import { absoluteUrl } from "@/lib/seo";

// Dữ liệu được sửa qua trang quản trị nên sitemap được tạo lại định kỳ (1 giờ).
export const revalidate = 3600;

function toDate(value?: string): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}/.test(value)) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, articles, projects] = await Promise.all([
    getProducts(),
    getCategories(),
    getArticles(),
    getProjects(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/san-pham"), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/co-nhan-tao"), changeFrequency: "monthly", priority: 0.8 },
    { url: absoluteUrl("/gioi-thieu"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/lien-he"), changeFrequency: "yearly", priority: 0.5 },
    ...(projects.length ? [{ url: absoluteUrl("/cong-trinh"), changeFrequency: "weekly" as const, priority: 0.7 }] : []),
    ...(articles.length ? [{ url: absoluteUrl("/tin-tuc"), changeFrequency: "weekly" as const, priority: 0.7 }] : []),
  ];

  // Danh mục có trang riêng (href) đã nằm trong staticPages, không đưa URL chuyển hướng vào sitemap.
  const categoryPages: MetadataRoute.Sitemap = categories
    .filter((c) => c.slug && !c.href)
    .map((c) => ({
      url: absoluteUrl(`/danh-muc/${c.slug}`),
      changeFrequency: "weekly",
      priority: c.parentId ? 0.7 : 0.8,
    }));

  const productPages: MetadataRoute.Sitemap = products
    .filter((p) => p.slug)
    .map((p) => {
      const image = p.thumbnail || p.images?.[0];
      return {
        url: absoluteUrl(`/san-pham/${p.slug}`),
        changeFrequency: "monthly",
        priority: 0.6,
        ...(image ? { images: [absoluteUrl(image)] } : {}),
      };
    });

  const articlePages: MetadataRoute.Sitemap = articles
    .filter((a) => a.slug)
    .map((a) => ({
      url: absoluteUrl(`/tin-tuc/${a.slug}`),
      lastModified: toDate(a.updatedAt) || toDate(a.createdAt),
      changeFrequency: "monthly",
      priority: 0.6,
    }));

  const projectPages: MetadataRoute.Sitemap = projects
    .filter((p) => p.slug)
    .map((p) => ({
      url: absoluteUrl(`/cong-trinh/${p.slug}`),
      lastModified: toDate(p.updatedAt) || toDate(p.createdAt),
      changeFrequency: "monthly",
      priority: 0.5,
    }));

  return [...staticPages, ...categoryPages, ...productPages, ...articlePages, ...projectPages];
}
