import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { supabase, PRODUCT_IMAGE_BUCKET } from "@/lib/supabase";
import type { Product } from "@/data/products";

const PRODUCTS_KEY = ["products"] as const;

// Fields that can be written by the admin form (everything except the
// database-managed id/timestamps).
export type ProductInput = Omit<Product, "id" | "created_at" | "updated_at">;

// ---------- Queries (public read) ----------

export function useProducts() {
  return useQuery({
    queryKey: PRODUCTS_KEY,
    queryFn: async (): Promise<Product[]> => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useProductsByCategory(category: string | null) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, "category", category],
    enabled: !!category,
    queryFn: async (): Promise<Product[]> => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("category", category)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: [...PRODUCTS_KEY, "slug", slug],
    enabled: !!slug,
    queryFn: async (): Promise<Product | null> => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

// ---------- Image upload helpers (authenticated) ----------

// Upload a file to the product-images bucket and return its public URL.
export async function uploadProductImage(
  file: File,
  slug: string
): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  // Timestamp keeps replaced images from colliding in the CDN cache.
  const path = `${slug}-${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from(PRODUCT_IMAGE_BUCKET)
    .upload(path, file, { upsert: true, cacheControl: "3600" });
  if (error) throw error;

  return supabase.storage.from(PRODUCT_IMAGE_BUCKET).getPublicUrl(path).data
    .publicUrl;
}

// Derive the storage object path from a stored public URL, so we can delete it.
function storagePathFromUrl(url: string): string | null {
  const marker = `/${PRODUCT_IMAGE_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return url.slice(idx + marker.length);
}

async function removeProductImage(url: string | undefined | null) {
  if (!url) return;
  const path = storagePathFromUrl(url);
  if (!path) return;
  // Best-effort cleanup — don't fail the whole operation if this errors.
  await supabase.storage.from(PRODUCT_IMAGE_BUCKET).remove([path]);
}

// ---------- Mutations (authenticated / admin) ----------

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProductInput): Promise<Product> => {
      const { data, error } = await supabase
        .from("products")
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: PRODUCTS_KEY }),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
      previousImage,
    }: {
      id: string;
      input: ProductInput;
      previousImage?: string;
    }): Promise<Product> => {
      const { data, error } = await supabase
        .from("products")
        .update(input)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      // If the image changed, clean up the old object.
      if (previousImage && previousImage !== input.image) {
        await removeProductImage(previousImage);
      }
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: PRODUCTS_KEY }),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      image,
    }: {
      id: string;
      image?: string;
    }): Promise<void> => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
      await removeProductImage(image);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: PRODUCTS_KEY }),
  });
}
