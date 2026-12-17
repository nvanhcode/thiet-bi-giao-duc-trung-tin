import React from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { Product } from "@/types/product";
import { Category } from "@/types/category";
import { ChevronRight } from "lucide-react";

const outdoorProducts: Product[] = [
  {
    id: "1",
    name: "Thú nhún lò xo cho bé con Voi nhập khẩu TP2-025",
    slug: "thu-nhun-lo-xo-cho-be-con-voi-nhap-khau-tp2-025",
    thumbnail: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1596464716127-f2a82984de30?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-1"],
    oldPrice: 10500000,
    price: 8500000,
    discount: 34,
  },
  {
    id: "2",
    name: "Bập bấp đôi 2 chỗ ngồi ngoài trời cho bé TP3-001",
    slug: "bap-benh-doi-4-cho-ngoi-ngoai-troi-cho-be-tp3-002",
    thumbnail: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-1"],
    price: 3590000,
  },
  {
    id: "3",
    name: "Bập bấp đôi 4 chỗ ngồi ngoài trời cho bé TP3-002",
    slug: "bap-benh-doi-4-cho-ngoi-ngoai-troi-cho-be-tp3-002",
    thumbnail: "https://images.unsplash.com/photo-1545558014-8692077e9b5c?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1545558014-8692077e9b5c?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-1"],
    oldPrice: 4550000,
    price: 4200000,
    discount: 8,
  },
  {
    id: "4",
    name: "Xích đu lốp xe cho bé mầm non phi 60 TP4-001",
    slug: "cau-truot-lien-hoan-ngoai-troi-1-khoi-mai-meo-tp1-129",
    thumbnail: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-1"],
    oldPrice: 3500000,
    price: 2850000,
    discount: 19,
  },
  {
    id: "5",
    name: "Xích đu ngoài trời 3 con giống cho bé TP4-002",
    slug: "cau-truot-lien-hoan-ngoai-troi-1-khoi-mai-meo-tp1-129",
    thumbnail: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-1"],
    oldPrice: 3900000,
    price: 3490000,
    discount: 19,
  },
  {
    id: "6",
    name: "Thang leo cầu trượt ngoài trời mảng đơn Composite TP5-001",
    slug: "cau-truot-lien-hoan-ngoai-troi-1-khoi-mai-meo-tp1-129",
    thumbnail: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1596464716127-f2a82984de30?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-1"],
    oldPrice: 3590000,
    price: 3490000,
    discount: 3,
  },
  {
    id: "7",
    name: "Cầu trượt liên hoàn ngoài trời 2 khối kèm xà đu tay TP1-189",
    slug: "cau-truot-lien-hoan-ngoai-troi-2-khoi-tp1-189",
    thumbnail: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-1"],
    oldPrice: 24500000,
    price: 18900000,
    discount: 23,
  },
  {
    id: "8",
    name: "Cầu trượt liên hoàn ngoài trời 1 khối mái Mèo mảng đơn TP1-129",
    slug: "cau-truot-lien-hoan-ngoai-troi-1-khoi-mai-meo-tp1-129",
    thumbnail: "https://images.unsplash.com/photo-1545558014-8692077e9b5c?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1545558014-8692077e9b5c?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-1"],
    oldPrice: 32000000,
    price: 16920000,
    discount: 47,
  },
];

const furnitureProducts: Product[] = [
  {
    id: "9",
    name: "Kệ gỗ mầm non 2 tầng NT4-003 28cm",
    slug: "ke-go-mam-non-2-tang-nt4-003",
    thumbnail: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-2"],
    oldPrice: 1250000,
    price: 925000,
    discount: 26,
  },
  {
    id: "10",
    name: "Kệ gỗ mầm non 3 tầng NT4-004",
    slug: "ke-go-mam-non-2-tang-nt4-003",
    thumbnail: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1595428774223-ef52624120d2?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-2"],
    oldPrice: 1600000,
    price: 1420000,
    discount: 11,
  },
  {
    id: "11",
    name: "Bàn gỗ mầm non hình bán nguyệt cho bé NT1-013",
    slug: "ke-go-mam-non-2-tang-nt4-003",
    thumbnail: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-2"],
    oldPrice: 850000,
    price: 750000,
    discount: 12,
  },
  {
    id: "12",
    name: "Bàn gỗ mầm non hình vuông đẹp, giá rẻ NT1-012",
    slug: "ke-go-mam-non-2-tang-nt4-003",
    thumbnail: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-2"],
    oldPrice: 550000,
    price: 450000,
    discount: 18,
  },
  {
    id: "13",
    name: "Ghế gỗ cho bé mầm non chân gỗ 28cm NT1-009",
    slug: "ke-go-mam-non-2-tang-nt4-003",
    thumbnail: "https://images.unsplash.com/photo-1503602642458-232111445657?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1503602642458-232111445657?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-2"],
    oldPrice: 450000,
    price: 250000,
    discount: 44,
  },
  {
    id: "14",
    name: "Ghế gỗ chân sắt mầm non giá rẻ NT1-006",
    slug: "ke-go-mam-non-2-tang-nt4-003",
    thumbnail: "https://images.unsplash.com/photo-1580481072645-022f9a6d1270?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1580481072645-022f9a6d1270?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-2"],
    oldPrice: 350000,
    price: 240000,
    discount: 31,
  },
  {
    id: "15",
    name: "Giường lưới cho bé mầm non chân vuông NT2-001",
    slug: "ke-go-mam-non-2-tang-nt4-003",
    thumbnail: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-2"],
    oldPrice: 290000,
    price: 190000,
    discount: 34,
  },
  {
    id: "16",
    name: "Phản gỗ cho bé mầm non NT2-002",
    slug: "ke-go-mam-non-2-tang-nt4-003",
    thumbnail: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-2"],
    oldPrice: 425000,
    price: 385000,
    discount: 9,
  },
];

const importedProducts: Product[] = [
  {
    id: "17",
    name: "Bộ luyện tập cứ tay cho bé mầm non NK2-007",
    slug: "thu-nhun-lo-xo-cho-be-con-voi-nhap-khau-tp2-025",
    thumbnail: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1587654780291-39c9404d746b?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-3"],
    oldPrice: 2100000,
    price: 2025000,
    discount: 4,
  },
  {
    id: "18",
    name: "Máy tập gym đi bộ trên không cho bé NK2-003",
    slug: "thu-nhun-lo-xo-cho-be-con-voi-nhap-khau-tp2-025",
    thumbnail: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1596464716127-f2a82984de30?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-3"],
    oldPrice: 2250000,
    price: 1950000,
    discount: 13,
  },
  {
    id: "19",
    name: "Bàn nhựa đúc vuông nhập khẩu cho bé mầm non NK1-001",
    slug: "thu-nhun-lo-xo-cho-be-con-voi-nhap-khau-tp2-025",
    thumbnail: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-3"],
    oldPrice: 850000,
    price: 630000,
    discount: 26,
  },
  {
    id: "20",
    name: "Bàn nhựa đúc hình bán nguyệt cho bé nhập khẩu NK1-004",
    slug: "thu-nhun-lo-xo-cho-be-con-voi-nhap-khau-tp2-025",
    thumbnail: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-3"],
    oldPrice: 1850000,
    price: 1450000,
    discount: 22,
  },
];

const woodenProducts: Product[] = [
  {
    id: "25",
    name: "Cầu trượt liên hoàn gỗ ngoài trời 3 khối TPG1-010",
    slug: "cau-truot-lien-hoan-go-ngoai-troi-3-khoi-tpg1-010",
    thumbnail: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-4"],
    price: null,
  },
  {
    id: "26",
    name: "Mẫu vận động liên hoàn thể chất bằng gỗ cho bé TPG3-002",
    slug: "cau-truot-lien-hoan-go-ngoai-troi-3-khoi-tpg1-010",
    thumbnail: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-4"],
    price: null,
  },
  {
    id: "27",
    name: "Nhà khối cầu trượt gỗ ngoài trời cho bé 1 khối TPG1-003",
    slug: "cau-truot-lien-hoan-go-ngoai-troi-3-khoi-tpg1-010",
    thumbnail: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1596464716127-f2a82984de30?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-4"],
    price: 46000000,
  },
  {
    id: "28",
    name: "Cầu trượt liên hoàn gỗ trong nhà kèm vách leo núi TPG2-004",
    slug: "cau-truot-lien-hoan-go-ngoai-troi-3-khoi-tpg1-010",
    thumbnail: "https://images.unsplash.com/photo-1545558014-8692077e9b5c?q=80&w=400&auto=format&fit=crop",
    images: ["https://images.unsplash.com/photo-1545558014-8692077e9b5c?q=80&w=400&auto=format&fit=crop"],
    categoryIds: ["cat-4"],
    price: null,
    discount: 9,
  },
];

interface ProductSectionProps {
  categories?: Category[];
  products?: Product[];
}

interface ProductGroupProps {
  title: string;
  href: string;
  products: Product[];
}

function ProductGroup({ title, href, products }: ProductGroupProps) {
  if (products.length === 0) return null;

  return (
    <div className="mb-10">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
        <div className="flex items-center gap-2">
          <h2 className="bg-[#c8102e] text-white font-black text-xs md:text-sm px-4 py-1.5 rounded-r-full tracking-wider uppercase shadow">
            {title}
          </h2>
        </div>
        <Link
          href={href}
          className="text-xs md:text-sm font-semibold text-gray-500 hover:text-[#c8102e] flex items-center gap-1 transition-colors"
        >
          <span>
            Xem thêm<span className="sr-only"> {title.toLowerCase()}</span>
          </span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Grid 4 columns desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {products.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </div>
  );
}

export default function ProductSection({ categories = [], products = [] }: ProductSectionProps) {
  // Get root categories sorted by display order
  const rootCategories = categories
    .filter((c) => !c.parentId)
    .sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99));

  // Fallback if no categories passed
  if (rootCategories.length === 0) {
    return (
      <section className="w-full bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <ProductGroup
            title="ĐỒ CHƠI NGOÀI TRỜI"
            href="/danh-muc/thiet-bi-do-choi-ngoai-troi"
            products={outdoorProducts}
          />
          <ProductGroup
            title="NỘI THẤT MẦM NON"
            href="/danh-muc/thiet-bi-noi-that-phong-hoc"
            products={furnitureProducts}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="w-full bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {rootCategories.map((cat) => {
          // Find products for this category or child categories
          const childCatIds = categories.filter((c) => c.parentId === cat.id).map((c) => c.id);
          const targetCatIds = [cat.id, ...childCatIds];

          const groupProducts = products
            .filter((p) => (p.categoryIds || []).some((id) => targetCatIds.includes(id)))
            .slice(0, 8);

          if (groupProducts.length === 0) return null;

          return (
            <ProductGroup
              key={cat.id}
              title={cat.name.toUpperCase()}
              href={`/danh-muc/${cat.slug}`}
              products={groupProducts}
            />
          );
        })}
      </div>
    </section>
  );
}

