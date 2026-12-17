import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import productRedirects from "@/data/product-redirects.json";
import { getSiteInfo } from "@/lib/getSiteInfo";
import { getCategories } from "@/lib/getCategories";
import { getProducts } from "@/lib/getProducts";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWidgets from "@/components/FloatingWidgets";
import ProductDetailClient from "./ProductDetailClient";
import ProductCard from "@/components/ProductCard";
import { ChevronRight, Home as HomeIcon } from "lucide-react";
import { absoluteUrl, breadcrumbJsonLd, jsonLdString, siteBrand, toMetaDescription } from "@/lib/seo";
import { productDisplayName } from "@/lib/productName";
import ShareButtons from "@/components/ShareButtons";

export const revalidate = 3600; // ISR: dựng lại mỗi giờ, admin sửa sẽ revalidate ngay

// Mảng rỗng: không dựng sẵn lúc build, mỗi slug được dựng ở request đầu rồi cache theo ISR.
export async function generateStaticParams() {
  return [];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [siteInfo, allProducts] = await Promise.all([getSiteInfo(), getProducts()]);
  const product = allProducts.find((p) => p.slug === slug);
  if (!product) return {};

  const brand = siteBrand(siteInfo);
  const title = `${productDisplayName(product)} | ${brand}`;
  const description = toMetaDescription(product.summary || product.description);
  const image = product.thumbnail || product.images?.[0];
  const canonical = `/san-pham/${product.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      title,
      description,
      images: image ? [{ url: image, alt: productDisplayName(product) }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;

  const [siteInfo, categories, allProducts] = await Promise.all([
    getSiteInfo(),
    getCategories(),
    getProducts(),
  ]);

  const product = allProducts.find((p) => p.slug === slug);

  if (!product) {
    // Slug cũ (trước khi chuẩn hóa mã theo catalog) -> chuyển hướng vĩnh viễn
    const target = (productRedirects as Record<string, string>)[slug];
    if (target) {
      permanentRedirect(target);
    }
    notFound();
  }

  // Find primary category
  const primaryCategoryId = (product.categoryIds || [])[0];
  const primaryCategory = categories.find((c) => c.id === primaryCategoryId);

  // Related products
  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && (p.categoryIds || []).some((id) => product.categoryIds?.includes(id)))
    .slice(0, 4);

  const productUrl = `/san-pham/${product.slug}`;
  const productImages = [...(product.images || []), product.thumbnail]
    .filter((img): img is string => !!img)
    .filter((img, i, arr) => arr.indexOf(img) === i)
    .map((img) => absoluteUrl(img));
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${absoluteUrl(productUrl)}#product`,
    name: productDisplayName(product),
    url: absoluteUrl(productUrl),
    ...(product.code ? { sku: product.code, mpn: product.code } : {}),
    ...(productImages.length ? { image: productImages } : {}),
    description: toMetaDescription(product.summary || product.description, 5000),
    ...(primaryCategory ? { category: primaryCategory.name } : {}),
    ...(product.origin ? { countryOfOrigin: product.origin } : {}),
    ...(product.specifications?.length
      ? {
          additionalProperty: product.specifications.map((spec) => ({
            "@type": "PropertyValue",
            name: spec.key,
            value: spec.value,
          })),
        }
      : {}),
  };
  const breadcrumbLd = breadcrumbJsonLd([
    { name: "Trang chủ", path: "/" },
    ...(primaryCategory ? [{ name: primaryCategory.name, path: `/danh-muc/${primaryCategory.slug}` }] : []),
    { name: productDisplayName(product), path: productUrl },
  ]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString([productJsonLd, breadcrumbLd]) }}
      />
      <Header siteInfo={siteInfo} categories={categories} />

      {/* Breadcrumbs */}
      <div className="bg-white border-b border-gray-200 py-3">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-2 text-xs text-gray-600">
          <Link href="/" className="hover:text-[#c8102e] flex items-center gap-1">
            <HomeIcon className="w-3.5 h-3.5" />
            <span>Trang chủ</span>
          </Link>
          <ChevronRight className="w-3 h-3 text-gray-400" />

          {primaryCategory && (
            <>
              <Link href={`/danh-muc/${primaryCategory.slug}`} className="hover:text-[#c8102e]">
                {primaryCategory.name}
              </Link>
              <ChevronRight className="w-3 h-3 text-gray-400" />
            </>
          )}

          <span className="font-bold text-gray-900 truncate">{productDisplayName(product)}</span>
        </div>
      </div>

      {/* Main Detail Body */}
      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4 space-y-8">
          {/* Product Detail Card Component */}
          <ProductDetailClient product={product} siteInfo={siteInfo} />
          <ShareButtons
            path={productUrl}
            title={productDisplayName(product)}
            className="bg-white border border-gray-200 rounded-lg px-4 py-3"
          />

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="space-y-4 pt-4">
              <div className="border-b border-gray-200 pb-2 flex items-center justify-between">
                <span className="bg-[#c8102e] text-white font-black text-xs md:text-sm px-4 py-1.5 rounded-r-full tracking-wider uppercase shadow">
                  SẢN PHẨM CÙNG DANH MỤC
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer siteInfo={siteInfo} />
      <FloatingWidgets siteInfo={siteInfo} />
    </div>
  );
}
