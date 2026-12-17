import { getSiteInfo } from "@/lib/getSiteInfo";
import { getCategories } from "@/lib/getCategories";
import { absoluteUrl, siteBrand } from "@/lib/seo";

// Tóm tắt website cho các công cụ AI (chuẩn llms.txt), dựng lại mỗi giờ.
export const revalidate = 3600;

export async function GET() {
  const [siteInfo, categories] = await Promise.all([getSiteInfo(), getCategories()]);
  const brand = siteBrand(siteInfo);
  const rootCategories = categories.filter((c) => !c.parentId && c.slug);

  const lines = [
    `# ${brand}`,
    "",
    `> ${siteInfo.siteSubName || "Đồ chơi & thiết bị giáo dục mầm non"}. Phân phối đồ chơi ngoài trời, nội thất phòng học, thiết bị nuôi dưỡng và học liệu cho trường mầm non, khu vui chơi trên toàn quốc.`,
    "",
    ...(siteInfo.hotline ? [`- Hotline: ${siteInfo.hotline}`] : []),
    ...(siteInfo.email ? [`- Email: ${siteInfo.email}`] : []),
    ...(siteInfo.address ? [`- Địa chỉ: ${siteInfo.address}`] : []),
    "",
    "## Trang chính",
    "",
    `- [Trang chủ](${absoluteUrl("/")})`,
    `- [Tất cả sản phẩm](${absoluteUrl("/san-pham")})`,
    `- [Giới thiệu](${absoluteUrl("/gioi-thieu")})`,
    `- [Công trình đã thi công](${absoluteUrl("/cong-trinh")})`,
    `- [Tin tức](${absoluteUrl("/tin-tuc")})`,
    `- [Liên hệ & báo giá](${absoluteUrl("/lien-he")})`,
    "",
    "## Danh mục sản phẩm",
    "",
    ...rootCategories.map((c) => `- [${c.name}](${absoluteUrl(c.href || `/danh-muc/${c.slug}`)})`),
    "",
    "## Optional",
    "",
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
