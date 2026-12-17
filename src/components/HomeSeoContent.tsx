import Link from "next/link";
import { Category } from "@/types/category";

interface HomeSeoContentProps {
  categories?: Category[];
  siteName?: string;
}

/**
 * Đoạn giới thiệu dạng văn bản cho trang chủ: câu ngắn, nhiều đoạn,
 * liên kết nội bộ có anchor text mô tả rõ từng danh mục.
 */
export default function HomeSeoContent({ categories = [], siteName = "Phúc An Minh" }: HomeSeoContentProps) {
  const rootCategories = categories.filter((c) => !c.parentId && c.slug);
  const categoryHref = (c: Category) => c.href || `/danh-muc/${c.slug}`;

  return (
    <section className="w-full bg-white py-12 border-t border-gray-100">
      <div className="max-w-4xl mx-auto px-4 space-y-4 text-sm md:text-base text-gray-600 leading-relaxed">
        <h2 className="text-xl md:text-2xl font-black text-gray-900 leading-tight">
          Vì sao chọn đồ chơi và thiết bị mầm non {siteName}?
        </h2>
        <p>
          {siteName} chuyên cung cấp đồ chơi và thiết bị giáo dục mầm non chính hãng. Chúng tôi phục vụ trường mầm non
          công lập, trường tư thục và khu vui chơi trẻ em. Danh mục hiện có hơn 530 mã sản phẩm.
        </p>
        <p>
          Mọi sản phẩm đều đạt chuẩn quy định của Bộ Giáo dục & Đào tạo. Gỗ tự nhiên, nhựa nguyên sinh và sơn không độc
          hại giúp trẻ vui chơi an toàn. Sản phẩm được bảo hành chính hãng từ 12 đến 24 tháng.
        </p>
        <p>
          Đội ngũ của chúng tôi tư vấn và thiết kế phối cảnh 3D miễn phí. Chúng tôi giao hàng và lắp đặt tận nơi trên
          toàn quốc. Nhà trường nhận báo giá nhanh chỉ sau một cuộc gọi.
        </p>
        {rootCategories.length > 0 && (
          <>
            <p>Các nhóm sản phẩm chính gồm:</p>
            <ul className="list-disc pl-5 space-y-1">
              {rootCategories.map((c) => (
                <li key={c.id}>
                  <Link href={categoryHref(c)} className="text-[#c8102e] font-semibold hover:underline">
                    {c.name} cho trường mầm non
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <p>
          Bạn cần tư vấn cho một dự án cụ thể? Hãy{" "}
          <Link href="/lien-he" className="text-[#c8102e] font-semibold hover:underline">
            liên hệ {siteName} để nhận báo giá
          </Link>
          . Chúng tôi phản hồi trong giờ làm việc.
        </p>
      </div>
    </section>
  );
}
