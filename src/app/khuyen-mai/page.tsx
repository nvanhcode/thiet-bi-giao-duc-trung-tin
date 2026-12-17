import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { getSiteInfo } from "@/lib/getSiteInfo";
import { getCategories } from "@/lib/getCategories";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWidgets from "@/components/FloatingWidgets";
import { Home as HomeIcon, ChevronRight, Hammer, ArrowRight, PhoneCall } from "lucide-react";

export const revalidate = 3600; // ISR: dựng lại mỗi giờ, admin sửa sẽ revalidate ngay

export async function generateMetadata(): Promise<Metadata> {
  const siteInfo = await getSiteInfo();

  return {
    alternates: { canonical: "/khuyen-mai" },
    title: `Khuyến Mại | ${siteInfo.siteName || "PHÚC AN MINH"} - ${siteInfo.siteSubName || "Đồ Chơi & Thiết Bị Giáo Dục Mầm Non"}`,
    description: "Chương trình khuyến mại của Phúc An Minh đang được phát triển. Vui lòng quay lại sau hoặc liên hệ hotline để nhận báo giá ưu đãi.",
    robots: { index: false, follow: true },
  };
}

export default async function PromotionPage() {
  const [siteInfo, categories] = await Promise.all([getSiteInfo(), getCategories()]);
  const hotline = siteInfo.hotline || "";
  const hotlineHref = `tel:${hotline.replace(/\s+/g, "")}`;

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
          <span className="font-bold text-gray-900">Khuyến mại</span>
        </div>
      </div>

      <main className="flex-1 py-16 md:py-24">
        <div className="max-w-xl mx-auto px-4 text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[#c8102e]/10 text-[#c8102e] flex items-center justify-center">
            <Hammer className="w-8 h-8" />
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
              Tính năng đang phát triển
            </h1>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed">
              Trang khuyến mại đang được hoàn thiện và sẽ sớm ra mắt. Trong thời gian này, quý khách
              vui lòng xem danh mục sản phẩm hoặc liên hệ trực tiếp để nhận báo giá ưu đãi.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/san-pham"
              className="inline-flex items-center gap-2 bg-[#c8102e] hover:bg-red-700 text-white text-sm font-bold px-5 py-3 rounded-xl transition-colors"
            >
              Xem sản phẩm
              <ArrowRight className="w-4 h-4" />
            </Link>
            {hotline && (
              <a
                href={hotlineHref}
                className="inline-flex items-center gap-2 bg-white border border-gray-300 hover:border-[#c8102e] hover:text-[#c8102e] text-gray-800 text-sm font-bold px-5 py-3 rounded-xl transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                Hotline {hotline}
              </a>
            )}
          </div>
        </div>
      </main>

      <Footer siteInfo={siteInfo} />
      <FloatingWidgets siteInfo={siteInfo} />
    </div>
  );
}
