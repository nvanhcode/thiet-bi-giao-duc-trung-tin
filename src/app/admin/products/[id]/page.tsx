"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { FilterOptionsData, defaultFilterOptions } from "@/types/filter";
import ImageUploadInput from "@/components/ImageUploadInput";
import RichTextEditor from "@/components/RichTextEditor";
import {
  Package,
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  PlusCircle,
  X,
  Tag,
  Layers,
} from "lucide-react";
import { productDisplayName } from "@/lib/productName";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [filterOptions, setFilterOptions] = useState<FilterOptionsData>(defaultFilterOptions);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [formData, setFormData] = useState<Product | null>(null);

  useEffect(() => {
    fetchInitialData();
  }, [id]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, filterRes] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/filters"),
      ]);

      if (prodRes.ok && catRes.ok && filterRes.ok) {
        const allProducts: Product[] = await prodRes.json();
        const foundProd = allProducts.find((p) => p.id === id);

        if (foundProd) {
          setFormData({
            ...foundProd,
            images: foundProd.images || [foundProd.thumbnail],
            specifications: foundProd.specifications || [],
          });
        } else {
          showToast("Không tìm thấy sản phẩm!", "error");
        }

        setCategories(await catRes.json());
        setFilterOptions(await filterRes.json());
      }
    } catch (err) {
      showToast("Lỗi tải dữ liệu sản phẩm", "error");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  };

  const handleChange = (field: keyof Product, value: any) => {
    if (!formData) return;
    setFormData({ ...formData, [field]: value });
  };

  // Specs helper
  const addSpec = () => {
    if (!formData) return;
    setFormData({
      ...formData,
      specifications: [...(formData.specifications || []), { key: "", value: "" }],
    });
  };

  const updateSpec = (index: number, key: string, value: string) => {
    if (!formData) return;
    const updated = [...(formData.specifications || [])];
    updated[index] = { key, value };
    setFormData({ ...formData, specifications: updated });
  };

  const removeSpec = (index: number) => {
    if (!formData) return;
    const updated = (formData.specifications || []).filter((_, i) => i !== index);
    setFormData({ ...formData, specifications: updated });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData || !formData.name.trim()) {
      alert("Vui lòng nhập tên sản phẩm!");
      return;
    }

    setSaving(true);
    try {
      // Fetch existing products
      const resGet = await fetch("/api/admin/products");
      const existingProducts: Product[] = resGet.ok ? await resGet.json() : [];

      const currentSlug = formData.slug || generateSlug(formData.name);
      const updatedProd = { ...formData, slug: currentSlug };

      const existsIndex = existingProducts.findIndex((p) => p.id === updatedProd.id);
      let updatedList = [...existingProducts];

      if (existsIndex >= 0) {
        updatedList[existsIndex] = updatedProd;
      } else {
        updatedList.push(updatedProd);
      }

      const resPost = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedList),
      });

      if (resPost.ok) {
        showToast("Cập nhật sản phẩm thành công!", "success");
        setTimeout(() => router.push("/admin/products"), 1000);
      } else {
        showToast("Lỗi lưu sản phẩm!", "error");
      }
    } catch (err) {
      showToast("Lỗi kết nối server!", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-500 gap-2">
        <RefreshCw className="w-5 h-5 animate-spin text-[#c8102e]" />
        <span>Đang tải thông tin sản phẩm...</span>
      </div>
    );
  }

  if (!formData) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-[#c8102e] font-bold">Không tìm thấy sản phẩm yêu cầu!</p>
        <Link href="/admin/products" className="text-xs text-blue-600 underline">
          Quay lại danh sách sản phẩm
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-2xl flex items-center gap-3 text-sm font-bold border ${
            toast.type === "success"
              ? "bg-emerald-600 text-white border-emerald-500"
              : "bg-red-600 text-white border-red-500"
          }`}
        >
          {toast.type === "success" ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/products"
            className="p-2.5 rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-xl font-extrabold text-gray-900">Chỉnh Sửa Sản Phẩm: {productDisplayName(formData)}</h2>
            <p className="text-xs text-gray-500">
              Cập nhật thông tin chi tiết, mã sản phẩm, Rich Text Editor và thuộc tính bộ lọc
            </p>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="bg-[#c8102e] hover:bg-[#a00c24] text-white font-extrabold text-xs px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
        >
          {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Lưu Thay Đổi</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Basic Info */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 font-bold text-gray-800 text-base border-b pb-3 border-gray-100">
            <Package className="w-5 h-5 text-[#c8102e]" />
            <h3>Thông Tin Cơ Bản Sản Phẩm</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="md:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">
                Tên sản phẩm <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setFormData((prev) => (prev ? { ...prev, name, slug: generateSlug(name) } : null));
                }}
                className="w-full px-3.5 py-2.5 border rounded-lg text-sm font-extrabold outline-none focus:ring-2 focus:ring-[#c8102e]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Mã sản phẩm (Mã SP)</label>
              <input
                type="text"
                value={formData.code || ""}
                onChange={(e) => handleChange("code", e.target.value)}
                className="w-full px-3.5 py-2 border rounded-lg text-xs font-mono outline-none focus:ring-2 focus:ring-[#c8102e]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Slug SEO</label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => handleChange("slug", e.target.value)}
                className="w-full px-3.5 py-2 border rounded-lg text-xs font-mono outline-none bg-gray-50 focus:ring-2 focus:ring-[#c8102e]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Giá cũ (đ)</label>
              <input
                type="number"
                value={formData.oldPrice || ""}
                onChange={(e) => handleChange("oldPrice", Number(e.target.value) || null)}
                className="w-full px-3.5 py-2 border rounded-lg text-xs outline-none focus:ring-2 focus:ring-[#c8102e]"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Giá bán chính thức (đ)</label>
              <input
                type="number"
                value={formData.price || ""}
                onChange={(e) => handleChange("price", Number(e.target.value) || null)}
                className="w-full px-3.5 py-2 border rounded-lg text-xs font-extrabold text-[#c8102e] outline-none focus:ring-2 focus:ring-[#c8102e]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Categories */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 font-bold text-gray-800 text-base border-b pb-3 border-gray-100">
            <Layers className="w-5 h-5 text-[#c8102e]" />
            <h3>Danh Mục Sản Phẩm</h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-48 overflow-y-auto border p-4 rounded-xl bg-gray-50">
            {categories.map((cat) => {
              const isChecked = (formData.categoryIds || []).includes(cat.id);
              return (
                <label key={cat.id} className="flex items-center gap-2 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      const updated = e.target.checked
                        ? [...(formData.categoryIds || []), cat.id]
                        : (formData.categoryIds || []).filter((id) => id !== cat.id);
                      handleChange("categoryIds", updated);
                    }}
                    className="rounded text-[#c8102e] focus:ring-[#c8102e]"
                  />
                  <span className={cat.parentId ? "pl-2 text-gray-600 font-medium" : "font-extrabold text-gray-900"}>
                    {cat.parentId ? "↳ " : "📁 "}{cat.name}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Section 3: Filter Attribute Tagging (Dynamic from filters.json!) */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2 font-bold text-gray-800 text-base border-b pb-3 border-gray-100">
            <Tag className="w-5 h-5 text-amber-600" />
            <h3>Đánh Nhãn Thuộc Tính Bộ Lọc</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Số khối</label>
              <select
                value={formData.blockCount || ""}
                onChange={(e) => handleChange("blockCount", e.target.value)}
                className="w-full px-3.5 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-[#c8102e] outline-none"
              >
                <option value="">-- Chọn số khối --</option>
                {(filterOptions.blockCount || []).map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Mức đầu tư</label>
              <select
                value={formData.investmentLevel || ""}
                onChange={(e) => handleChange("investmentLevel", e.target.value)}
                className="w-full px-3.5 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-[#c8102e] outline-none"
              >
                <option value="">-- Chọn mức đầu tư --</option>
                {(filterOptions.investmentLevel || []).map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Nguồn gốc</label>
              <select
                value={formData.origin || ""}
                onChange={(e) => handleChange("origin", e.target.value)}
                className="w-full px-3.5 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-[#c8102e] outline-none"
              >
                <option value="">-- Chọn nguồn gốc --</option>
                {(filterOptions.origin || []).map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Kiểu máng trượt</label>
              <select
                value={formData.slideType || ""}
                onChange={(e) => handleChange("slideType", e.target.value)}
                className="w-full px-3.5 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-[#c8102e] outline-none"
              >
                <option value="">-- Chọn kiểu máng trượt --</option>
                {(filterOptions.slideType || []).map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Tính năng tích hợp</label>
              <select
                value={formData.feature || ""}
                onChange={(e) => handleChange("feature", e.target.value)}
                className="w-full px-3.5 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-[#c8102e] outline-none"
              >
                <option value="">-- Chọn tính năng tích hợp --</option>
                {(filterOptions.feature || []).map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Image Upload */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <ImageUploadInput
            label="Hình ảnh đại diện Thumbnail (Tự nén WebP)"
            value={formData.thumbnail}
            onChange={(url) => handleChange("thumbnail", url)}
            previewAspect="video"
          />
        </div>

        {/* Section 5: Specifications Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b pb-3 border-gray-100">
            <h3 className="font-bold text-gray-800 text-base">Thông Số Kỹ Thuật Chi Tiết</h3>
            <button
              type="button"
              onClick={addSpec}
              className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Thêm thông số mới</span>
            </button>
          </div>

          <div className="space-y-2">
            {(formData.specifications || []).map((spec, index) => (
              <div key={index} className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Tên thông số (Kích thước, Chất liệu...)"
                  value={spec.key}
                  onChange={(e) => updateSpec(index, e.target.value, spec.value)}
                  className="w-1/3 px-3.5 py-2 border rounded-lg text-xs font-bold bg-gray-50 outline-none"
                />
                <input
                  type="text"
                  placeholder="Giá trị thông số..."
                  value={spec.value}
                  onChange={(e) => updateSpec(index, spec.key, e.target.value)}
                  className="flex-1 px-3.5 py-2 border rounded-lg text-xs bg-white outline-none focus:ring-2 focus:ring-[#c8102e]"
                />
                <button
                  type="button"
                  onClick={() => removeSpec(index)}
                  className="text-gray-400 hover:text-red-600 p-1.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 6: WYSIWYG Rich Text Editor */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
          <RichTextEditor
            label="Mô Tả Bài Viết Chi Tiết (WYSIWYG Rich Text Editor)"
            value={formData.description || ""}
            onChange={(html) => handleChange("description", html)}
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#c8102e] hover:bg-[#a00c24] text-white font-extrabold text-sm px-8 py-3.5 rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 uppercase"
          >
            {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Lưu Thay Đổi Sản Phẩm</span>
          </button>
        </div>
      </form>
    </div>
  );
}
