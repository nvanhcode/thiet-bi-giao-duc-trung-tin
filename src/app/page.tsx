import React from "react";
import { getSiteInfo } from "@/lib/getSiteInfo";
import { getCategories } from "@/lib/getCategories";
import { getProducts } from "@/lib/getProducts";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import AboutSection from "@/components/AboutSection";
import ProductSection from "@/components/ProductSection";
import ProjectSection from "@/components/ProjectSection";
import NewsSection from "@/components/NewsSection";
import QuoteFormBanner from "@/components/QuoteFormBanner";
import HomeSeoContent from "@/components/HomeSeoContent";
import Footer from "@/components/Footer";
import FloatingWidgets from "@/components/FloatingWidgets";
import type { Metadata } from "next";

export const revalidate = 3600; // ISR: dựng lại mỗi giờ, admin sửa sẽ revalidate ngay

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [siteInfo, categories, products] = await Promise.all([
    getSiteInfo(),
    getCategories(),
    getProducts(),
  ]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header siteInfo={siteInfo} categories={categories} />
      <main className="flex-1">
        <Hero siteInfo={siteInfo} categories={categories} />
        <AboutSection aboutSection={siteInfo.aboutSection} categories={categories} headingLevel="h1" />
        <ProductSection categories={categories} products={products} />
        <ProjectSection />
        <NewsSection />
        <HomeSeoContent categories={categories} />
        <QuoteFormBanner siteInfo={siteInfo} />
      </main>
      <Footer siteInfo={siteInfo} />
      <FloatingWidgets siteInfo={siteInfo} />
    </div>
  );
}

