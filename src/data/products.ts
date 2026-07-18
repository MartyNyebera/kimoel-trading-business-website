// Shared product types and category constants.
//
// Product DATA no longer lives here — it is stored in Supabase and fetched at
// runtime via the hooks in `src/hooks/useProducts.ts`. This file is now the
// single source of truth for the Product shape and the fixed category list.

// Category thumbnail images (used by the homepage category tiles only — these
// are UI decoration, unrelated to product rows in the database).
import electricalImage from "@/assets/ELECTRICAL.jpg";
import mechanicalImage from "@/assets/MECHANICAL COMPONENTS.png";
import pneumaticsImage from "@/assets/PNEUMATICS.png";
import toolsImage from "@/assets/TOOLS.jpeg";

// A product as stored in Supabase. Field names are snake_case to match the
// database columns exactly, so no mapping layer is needed.
export interface Product {
  id: string; // uuid primary key
  slug: string; // URL identifier, e.g. "electrical-supply"
  title: string;
  description: string; // short one-liner for cards
  image: string; // public Storage URL
  image_alt: string;
  category: string;
  brand: string;
  model: string;
  type: string;
  about: string; // long paragraph
  specifications: string[]; // bullet list
  created_at?: string;
  updated_at?: string;
}

// The four fixed product categories. Single source of truth — used by the
// homepage tiles, the admin form's category <Select>, and validation.
export const PRODUCT_CATEGORIES = [
  "Electrical",
  "Mechanical Components",
  "Automation & Pneumatics",
  "Systems & Tooling",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

// Per-category display metadata for the homepage category tiles.
export interface CategoryMeta {
  description: string;
  image: string;
}

export const CATEGORY_META: Record<ProductCategory, CategoryMeta> = {
  Electrical: {
    description:
      "Electrical supplies and equipment including panels, cable trays, and more.",
    image: electricalImage,
  },
  "Mechanical Components": {
    description:
      "Industrial-grade motors, bearings, and seals for durability and precision.",
    image: mechanicalImage,
  },
  "Automation & Pneumatics": {
    description:
      "Pneumatic and automation parts designed for smooth control and efficiency.",
    image: pneumaticsImage,
  },
  "Systems & Tooling": {
    description:
      "Custom conveyor systems, jigs, and fixtures for industrial use.",
    image: toolsImage,
  },
};

// Turn a product title into a URL-safe slug: "AC Motors & Gear" -> "ac-motors-gear".
export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
