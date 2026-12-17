import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { getSiteInfo } from "@/lib/getSiteInfo";
import { getCategories } from "@/lib/getCategories";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWidgets from "@/components/FloatingWidgets";
import {
  Home as HomeIcon,
  ChevronRight,
  PhoneCall,
  MessageCircle,
  FileText,
  CheckCircle2,
  Truck,
  Scissors,
  MapPin,
  Sprout,
  Leaf,
  Wheat,
} from "lucide-react";

export const revalidate = 3600; // ISR: dựng lại mỗi giờ, admin sửa sẽ revalidate ngay

const PAGE_TITLE = "Thảm cỏ nhân tạo – Bán lẻ giá buôn";
const PAGE_DESCRIPTION =
  "Bán lẻ thảm cỏ nhân tạo giá như bán buôn: cỏ 2cm, 3cm, 4.5cm. Mềm mượt, không phai màu, cắt lẻ theo yêu cầu, giao hàng toàn quốc. Giá chỉ từ 50.000đ/m².";

const GRASS_TYPES = [
  {
    height: "2cm",
    icon: Sprout,
    title: "Cỏ 2cm",
    desc: "Nhỏ gọn, tiết kiệm, thoát nước nhanh.",
  },
  {
    height: "3cm",
    icon: Leaf,
    title: "Cỏ 3cm",
    desc: "Phổ biến nhất, mềm êm, ứng dụng đa dạng.",
    popular: true,
  },
  {
    height: "4.5cm",
    icon: Wheat,
    title: "Cỏ 4.5cm",
    desc: "Siêu dày, siêu êm, cảm giác như cỏ thật.",
  },
];

const BENEFITS = [
  "Mềm mượt, không phai màu, không thấm nước",
  "Lót ban công – sân vườn – lớp học – khu vui chơi – decor shop",
  "Giao hàng tận nhà – cắt lẻ theo yêu cầu",
  "Giá chỉ từ 50.000đ/m² (tùy độ dày)",
];

const GALLERY = [
  { src: "/co-nhan-tao/co-nhan-tao-4.jpg", alt: "Thảm cỏ nhân tạo trải rộng" },
  { src: "/co-nhan-tao/co-nhan-tao-1.jpg", alt: "Cận cảnh sợi cỏ nhân tạo" },
  { src: "/co-nhan-tao/co-nhan-tao-2.jpg", alt: "Mẫu cỏ nhân tạo" },
  { src: "/co-nhan-tao/co-nhan-tao-3.jpg", alt: "Mẫu cỏ nhân tạo dày" },
  { src: "/co-nhan-tao/co-nhan-tao-5.jpg", alt: "Cuộn thảm cỏ nhân tạo" },
];

const SHOP_ADDRESS = "Số 14LK23, KĐT Vân Canh, Sơn Đồng, Hà Nội";

export async function generateMetadata(): Promise<Metadata> {
  const siteInfo = await getSiteInfo();

  return {
    alternates: { canonical: "/co-nhan-tao" },
    title: `Cỏ Nhân Tạo | ${siteInfo.siteName || "PHÚC AN MINH"} - ${siteInfo.siteSubName || "Đồ Chơi & Thiết Bị Giáo Dục Mầm Non"}`,
    description: PAGE_DESCRIPTION,
    openGraph: {
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      images: ["/co-nhan-tao/co-nhan-tao-4.jpg"],
    },
  };
}

export default async function ArtificialGrassPage() {
  const [siteInfo, categories] = await Promise.all([getSiteInfo(), getCategories()]);
  const hotline = siteInfo.hotline || "";
  const hotlineHref = `tel:${hotline.replace(/\s+/g, "")}`;
  const zaloPhone = (siteInfo.zaloNumber || hotline).replace(/\s+/g, "");

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header siteInfo={siteInfo} categories={categories} />

      {/* Breadcrumb Navigation */}
      <div className="bg-white border-b border-gray-200 py-3">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-2 text-xs text-gray-600">
          <Link href="/" className="hover:text-[#c8102e] flex items-center gap-1 transition-colors">
            <HomeIcon className="w-3.5 h-3.5" />
            <span>Trang chủ</span>
          </Link>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <Link href="/san-pham" className="hover:text-[#c8102e] transition-colors">
            Sản phẩm
          </Link>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <span className="font-bold text-gray-900">Cỏ nhân tạo</span>
        </div>
      </div>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-10 md:py-14 grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            <div className="space-y-5 order-2 md:order-1">
              <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full">
                <Leaf className="w-3.5 h-3.5" />
                Danh mục sản phẩm · Cỏ nhân tạo
              </span>
              <h1 className="text-2xl md:text-4xl font-black text-gray-900 tracking-tight leading-tight">
                Bán lẻ thảm cỏ nhân tạo
                <span className="block text-[#c8102e]">giá rẻ như bán buôn</span>
              </h1>
              <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                Bạn đang muốn làm đẹp sân vườn, ban công, quán cà phê hay khu vui chơi cho bé? Ngại mua ít
                bị tính giá cao? Ở đây thì <strong className="text-gray-900">không</strong> — chúng tôi{" "}
                <strong className="text-gray-900">bán lẻ giá buôn, không ép số lượng</strong>, đủ các loại
                cỏ từ 2cm, 3cm đến 4.5cm.
              </p>

              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold text-gray-500 uppercase">Giá chỉ từ</span>
                <span className="text-3xl md:text-4xl font-black text-[#c8102e]">50.000đ</span>
                <span className="text-sm font-bold text-gray-500">/m²</span>
              </div>
              <p className="text-xs text-gray-500 -mt-3">Tùy độ dày – liên hệ để nhận báo giá chi tiết.</p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                {hotline && (
                  <a
                    href={hotlineHref}
                    className="inline-flex items-center justify-center gap-2 bg-[#c8102e] hover:bg-red-700 text-white text-sm font-bold px-5 py-3 rounded-xl transition-colors"
                  >
                    <PhoneCall className="w-4 h-4" />
                    Gọi {hotline}
                  </a>
                )}
                {zaloPhone && (
                  <a
                    href={`https://zalo.me/${zaloPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-white border border-gray-300 hover:border-[#c8102e] hover:text-[#c8102e] text-gray-800 text-sm font-bold px-5 py-3 rounded-xl transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Nhắn Zalo xem mẫu
                  </a>
                )}
              </div>
            </div>

            <div className="order-1 md:order-2 rounded-2xl overflow-hidden border border-gray-200 shadow-sm aspect-[4/3] bg-gray-100">
              <img loading="lazy" decoding="async"
                src="/co-nhan-tao/co-nhan-tao-4.jpg"
                alt="Thảm cỏ nhân tạo"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Grass types */}
        <section className="max-w-7xl mx-auto px-4 py-10 md:py-14">
          <div className="mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-black text-gray-900">Đủ các loại chiều cao phổ biến</h2>
            <p className="text-sm text-gray-600 mt-1">Từ 2cm, 3cm đến 4.5cm – có hết, giá siêu mềm.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {GRASS_TYPES.map(({ height, icon: Icon, title, desc, popular }) => (
              <div
                key={height}
                className={`relative bg-white rounded-2xl p-5 border transition-colors ${
                  popular ? "border-green-600 ring-1 ring-green-600" : "border-gray-200 hover:border-green-600"
                }`}
              >
                {popular && (
                  <span className="absolute -top-2.5 right-4 bg-green-600 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded-full">
                    Phổ biến nhất
                  </span>
                )}
                <div className="w-10 h-10 rounded-xl bg-green-50 text-green-700 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-lg font-black text-gray-900">{title}</h3>
                </div>
                <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Benefits + delivery */}
        <section className="bg-white border-y border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-10 md:py-14 grid md:grid-cols-2 gap-8 md:gap-12">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-gray-900 mb-5">Vì sao chọn cỏ nhân tạo của chúng tôi?</h2>
              <ul className="space-y-3">
                {BENEFITS.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-sm text-gray-700">
                    <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-px" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 content-start">
              <div className="rounded-2xl bg-gray-50 border border-gray-200 p-5">
                <Scissors className="w-6 h-6 text-[#c8102e] mb-3" />
                <h3 className="font-bold text-gray-900">Bán lẻ – giá buôn</h3>
                <p className="text-sm text-gray-600 mt-1">Không ép số lượng, cắt lẻ theo đúng diện tích bạn cần.</p>
              </div>
              <div className="rounded-2xl bg-gray-50 border border-gray-200 p-5">
                <Truck className="w-6 h-6 text-[#c8102e] mb-3" />
                <h3 className="font-bold text-gray-900">Giao hàng toàn quốc</h3>
                <p className="text-sm text-gray-600 mt-1">Giao tận nhà, đóng gói cẩn thận theo cuộn.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Gallery */}
        <section className="max-w-7xl mx-auto px-4 py-10 md:py-14">
          <h2 className="text-xl md:text-2xl font-black text-gray-900 mb-6">Hình ảnh thực tế</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {GALLERY.map((img, i) => (
              <div
                key={img.src}
                className={`rounded-xl overflow-hidden border border-gray-200 bg-gray-100 ${
                  i === 0 ? "col-span-2 row-span-2 aspect-square md:aspect-auto" : "aspect-square"
                }`}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section className="max-w-7xl mx-auto px-4 pb-14">
          <div className="rounded-2xl bg-[#c8102e] text-white p-6 md:p-10 grid md:grid-cols-[1fr_auto] gap-6 items-center">
            <div className="space-y-3">
              <h2 className="text-xl md:text-2xl font-black">Liên hệ ngay để xem mẫu & nhận báo giá chi tiết</h2>
              <div className="space-y-1.5 text-sm text-white/90">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Địa chỉ: {SHOP_ADDRESS}</span>
                </p>
                {hotline && (
                  <p className="flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 shrink-0" />
                    <span>Hotline: {hotline}</span>
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row md:flex-col gap-3">
              {hotline && (
                <a
                  href={hotlineHref}
                  className="inline-flex items-center justify-center gap-2 bg-white text-[#c8102e] hover:bg-red-50 text-sm font-bold px-5 py-3 rounded-xl transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  Gọi {hotline}
                </a>
              )}
              <Link
                href="/bao-gia"
                className="inline-flex items-center justify-center gap-2 border border-white/60 hover:bg-white/10 text-white text-sm font-bold px-5 py-3 rounded-xl transition-colors"
              >
                <FileText className="w-4 h-4" />
                Gửi yêu cầu báo giá
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer siteInfo={siteInfo} />
      <FloatingWidgets siteInfo={siteInfo} />
    </div>
  );
}
