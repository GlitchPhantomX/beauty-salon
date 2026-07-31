import { createClient } from "@/lib/supabase/server";
import type { ProductRow, ProductWithCategory } from "@/types/database";

// ============================================================
// Typed data-fetching functions for products
// All functions are server-side (use in Server Components / Route Handlers)
// ============================================================

function productWithCategoryQuery() {
  return createClient()
    .from("products")
    .select<"*", ProductWithCategory>("*, categories(*)");
}

/**
 * Get all products, ordered by newest first.
 */
export async function getAllProducts(): Promise<ProductWithCategory[]> {
  const { data, error } = await productWithCategoryQuery()
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching all products:", error);
    return [];
  }

  return data ?? [];
}

/**
 * Get a single product by its ID.
 */
export async function getProductById(
  id: number
): Promise<ProductWithCategory | null> {
  const { data, error } = await productWithCategoryQuery()
    .eq("id", id)
    .single();

  if (error) {
    console.error(`Error fetching product ${id}:`, error);
    return null;
  }

  return data;
}

/**
 * Get a single product by its slug.
 */
export async function getProductBySlug(
  slug: string
): Promise<ProductWithCategory | null> {
  const { data, error } = await productWithCategoryQuery()
    .eq("slug", slug)
    .single();

  if (error) {
    console.error(`Error fetching product by slug "${slug}":`, error);
    return null;
  }

  return data;
}

/**
 * Get all products in a given category (by slug: "face", "eyes", "lips").
 */
export async function getProductsByCategory(
  categorySlug: string
): Promise<ProductWithCategory[]> {
  const { data, error } = await productWithCategoryQuery()
    .eq("categories.slug", categorySlug)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(`Error fetching products for category "${categorySlug}":`, error);
    return [];
  }

  return data ?? [];
}

/**
 * Get all bestseller products.
 */
export async function getBestSellers(): Promise<ProductWithCategory[]> {
  const { data, error } = await productWithCategoryQuery()
    .eq("is_bestseller", true)
    .order("rating", { ascending: false });

  if (error) {
    console.error("Error fetching bestsellers:", error);
    return [];
  }

  return data ?? [];
}

/**
 * Get all trending products.
 */
export async function getTrending(): Promise<ProductWithCategory[]> {
  const { data, error } = await productWithCategoryQuery()
    .eq("is_trending", true)
    .order("rating", { ascending: false });

  if (error) {
    console.error("Error fetching trending products:", error);
    return [];
  }

  return data ?? [];
}

/**
 * Get all new-arrival products.
 */
export async function getNewArrivals(): Promise<ProductWithCategory[]> {
  const { data, error } = await productWithCategoryQuery()
    .eq("is_new", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching new arrivals:", error);
    return [];
  }

  return data ?? [];
}

/**
 * Get paginated products.
 */
export async function getProductsPaginated(
  page: number = 1,
  pageSize: number = 12
): Promise<{ products: ProductWithCategory[]; total: number }> {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const client = createClient();

  const { data, error, count } = await client
    .from("products")
    .select<"*", ProductWithCategory>("*, categories(*)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching paginated products:", error);
    return { products: [], total: 0 };
  }

  return { products: data ?? [], total: count ?? 0 };
}

/**
 * Search products by title (case-insensitive).
 */
export async function searchProducts(
  query: string
): Promise<ProductWithCategory[]> {
  const { data, error } = await productWithCategoryQuery()
    .ilike("title", `%${query}%`)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(`Error searching products for "${query}":`, error);
    return [];
  }

  return data ?? [];
}

/**
 * Get related products (same category, excluding the given product ID).
 */
export async function getRelatedProducts(
  productId: number,
  categoryId: number,
  limit: number = 5
): Promise<ProductWithCategory[]> {
  const { data, error } = await productWithCategoryQuery()
    .eq("category_id", categoryId)
    .neq("id", productId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error(`Error fetching related products for product ${productId}:`, error);
    return [];
  }

  return data ?? [];
}
