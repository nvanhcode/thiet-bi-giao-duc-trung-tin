export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string | null; // null for root category
  icon?: string;
  color?: string;
  image?: string;
  displayOrder?: number;
  href?: string; // custom landing page instead of /danh-muc/{slug}
}

