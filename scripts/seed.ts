/**
 * Seed Script — Migrate hardcoded data from data/data.ts into Supabase.
 *
 * Usage:
 *   npx tsx scripts/seed.ts
 *
 * This script:
 *   1. Reads all product arrays from data/data.ts
 *   2. Deduplicates by title (category arrays first, then feature arrays)
 *   3. Auto-categorizes uncategorized products by keyword matching
 *   4. Maps products to the new schema (categories, flags, images)
 *   5. Inserts into Supabase using the admin client (bypasses RLS)
 *   6. Logs a summary
 */

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { createAdminClient } from "../src/lib/supabase/admin";
import type { ProductInsert } from "../src/types/database";

// ---- Data Imports ----
import {
  bestSellerData,
  trendingData,
  bestSellerPageData,
  newData,
  faceData,
  eyesData,
  lipsData,
  shopallData,
} from "../data/data";

// ---- Types ----

interface RawProduct {
  id: number;
  image: string;
  img?: string;
  title: string;
  price: number;
  ratingNum: number;
  reviews: string;
  latest?: string;
  new?: string;
}

// ---- Helpers ----

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseReviewCount(str: string): number {
  const match = str.match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

// ---- Category lookup ----

const CATEGORIES: Record<string, { name: string; slug: string }> = {
  face: { name: "Face", slug: "face" },
  eyes: { name: "Eyes", slug: "eyes" },
  lips: { name: "Lips", slug: "lips" },
};

// ---- Keyword-based auto-categorization ----
// Applied to products that didn't get a category from any source array.
// Priority-ordered: first matching keyword wins.

interface CategoryRule {
  keywords: string[];
  slug: string;
}

const CATEGORY_RULES: CategoryRule[] = [
  { keywords: ["foundation", "powder"], slug: "face" },
  { keywords: ["eyeshadow", "eyeliner", "eye pencil"], slug: "eyes" },
  { keywords: ["lipstick", "lip pencil", "kiss"], slug: "lips" },
];

function autoCategorize(title: string): { slug: string | null; isGuess: boolean } {
  const lower = title.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    for (const kw of rule.keywords) {
      if (lower.includes(kw)) {
        return { slug: rule.slug, isGuess: false };
      }
    }
  }

  // Known ambiguous products — manually mapped with explicit flag
  if (lower === "sculpting makeup") {
    return { slug: "face", isGuess: true };
  }

  return { slug: null, isGuess: false };
}

// ---- Main ----

async function main() {
  const supabase = createAdminClient();

  // ----------------------------------------------------------
  // 1. Fetch or verify categories exist
  // ----------------------------------------------------------
  const { data: existingCategories, error: catError } = await supabase
    .from("categories")
    .select("id, slug");

  if (catError) {
    console.error("Failed to fetch categories:", catError.message);
    process.exit(1);
  }

  const categoryMap = new Map<string, number>();
  for (const cat of existingCategories ?? []) {
    categoryMap.set(cat.slug, cat.id);
  }

  if (categoryMap.size < 3) {
    console.error(
      "Categories missing. Run the migration SQL first (supabase/migrations/00001_initial_schema.sql)"
    );
    process.exit(1);
  }

  console.log(`✓ Found ${categoryMap.size} categories`);

  // ----------------------------------------------------------
  // 2. Build a deduplicated product list
  // ----------------------------------------------------------
  //
  // IMPORTANT: Category-specific arrays are processed FIRST so they
  // set the category. Feature arrays (bestSeller, trending, new) and
  // shopall are processed later — they add flags but don't overwrite
  // an already-set category.
  //
  // If a product still has no category after all arrays, auto-categorize
  // by keyword in its title.

  interface UnifiedProduct {
    title: string;
    image: string;
    hoverImage: string;
    price: number;
    rating: number;
    reviewCount: number;
    categorySlug: string | null;
    categoryGuessed: boolean;  // true if assigned by keyword fallback
    isNew: boolean;
    isBestseller: boolean;
    isTrending: boolean;
  }

  const seen = new Map<string, UnifiedProduct>();

  function addOrMerge(items: RawProduct[], config: {
    categorySlug: string | null;
    markNew: boolean;
    markBestseller: boolean;
    markTrending: boolean;
  }) {
    for (const item of items) {
      const existing = seen.get(item.title);
      const hoverImg = item.img || item.image;

      if (existing) {
        // Merge flags — keep the broadest set
        if (config.markNew || item.latest === "New" || item.new === "New") existing.isNew = true;
        if (config.markBestseller) existing.isBestseller = true;
        if (config.markTrending) existing.isTrending = true;

        // Update category if not yet set
        if (!existing.categorySlug && config.categorySlug) {
          existing.categorySlug = config.categorySlug;
        }

        // Track distinct hover image
        if (existing.hoverImage === existing.image && hoverImg !== existing.image) {
          existing.hoverImage = hoverImg;
        }

        // Highest review_count wins (more reviews = more reliable data)
        const incomingReviewCount = parseReviewCount(item.reviews);
        if (incomingReviewCount > existing.reviewCount) {
          console.log(`  ~ "${item.title}": rating ${existing.rating}→${item.ratingNum}, reviews ${existing.reviewCount}→${incomingReviewCount} (from higher-review source)`);
          existing.rating = item.ratingNum;
          existing.reviewCount = incomingReviewCount;
        }
      } else {
        const isNewFlag = config.markNew || item.latest === "New" || item.new === "New";
        seen.set(item.title, {
          title: item.title,
          image: item.image,
          hoverImage: hoverImg,
          price: item.price,
          rating: item.ratingNum,
          reviewCount: parseReviewCount(item.reviews),
          categorySlug: config.categorySlug,
          categoryGuessed: false,
          isNew: isNewFlag,
          isBestseller: config.markBestseller,
          isTrending: config.markTrending,
        });
      }
    }
  }

  // --- Process order: category arrays FIRST, then feature arrays ---

  // Category-specific (face / eyes / lips)
  addOrMerge(faceData, { categorySlug: "face", markNew: true, markBestseller: false, markTrending: false });
  addOrMerge(eyesData, { categorySlug: "eyes", markNew: true, markBestseller: false, markTrending: false });
  addOrMerge(lipsData, { categorySlug: "lips", markNew: true, markBestseller: false, markTrending: false });

  // Feature-specific (best seller / trending / new)
  addOrMerge(bestSellerData, { categorySlug: null, markNew: false, markBestseller: true, markTrending: false });
  addOrMerge(bestSellerPageData, { categorySlug: null, markNew: false, markBestseller: true, markTrending: false });
  addOrMerge(trendingData, { categorySlug: null, markNew: false, markBestseller: false, markTrending: true });
  addOrMerge(newData, { categorySlug: null, markNew: true, markBestseller: false, markTrending: false });

  // Catch-all
  addOrMerge(shopallData, { categorySlug: null, markNew: false, markBestseller: false, markTrending: false });

  // --- Auto-categorize any remaining uncategorized products ---
  let guessedCount = 0;
  for (const product of seen.values()) {
    if (!product.categorySlug) {
      const result = autoCategorize(product.title);
      if (result.slug) {
        product.categorySlug = result.slug;
        product.categoryGuessed = result.isGuess;
        if (result.isGuess) guessedCount++;
      }
    }
  }

  const products = Array.from(seen.values());
  console.log(`✓ Deduplicated ${seen.size} unique products (from 8 source arrays)`);

  // Summary of auto-categorization
  const autoCategorized = products.filter(p => p.categorySlug && !p.categoryGuessed && !faceData.some(d => d.title === p.title) && !eyesData.some(d => d.title === p.title) && !lipsData.some(d => d.title === p.title));
  if (autoCategorized.length > 0) {
    console.log(`  - ${autoCategorized.length} products auto-categorized by keyword`);
    for (const p of autoCategorized) {
      console.log(`    ✓ "${p.title}" → ${p.categorySlug}`);
    }
  }
  if (guessedCount > 0) {
    console.log(`  - ${guessedCount} product(s) assigned by manual guess (flagged below)`);
  }

  // ----------------------------------------------------------
  // 3. Insert into Supabase
  // ----------------------------------------------------------

  const inserts: ProductInsert[] = products.map((p) => ({
    title: p.title,
    slug: slugify(p.title),
    description: "I am a product description. A great place to sell your product and grab buyers attention.",
    price: p.price,
    category_id: p.categorySlug ? (categoryMap.get(p.categorySlug) ?? null) : null,
    image_url: p.image,
    hover_image_url: p.hoverImage,
    rating: p.rating,
    review_count: p.reviewCount,
    stock_quantity: 50,
    is_new: p.isNew,
    is_bestseller: p.isBestseller,
    is_trending: p.isTrending,
  }));

  // Insert in batches of 10 to avoid overwhelming the API
  const BATCH_SIZE = 10;
  let inserted = 0;
  let skipped = 0;

  for (let i = 0; i < inserts.length; i += BATCH_SIZE) {
    const batch = inserts.slice(i, i + BATCH_SIZE);

    const { data, error } = await supabase
      .from("products")
      .upsert(batch, {
        onConflict: "slug",
        ignoreDuplicates: true,
      })
      .select("id, slug");

    if (error) {
      console.error(`  Batch ${Math.floor(i / BATCH_SIZE) + 1}: ERROR — ${error.message}`);
      skipped += batch.length;
    } else {
      inserted += data?.length ?? 0;
      skipped += batch.length - (data?.length ?? 0);
      console.log(`  Batch ${Math.floor(i / BATCH_SIZE) + 1}: ${data?.length ?? 0} inserted`);
    }
  }

  // ----------------------------------------------------------
  // 4. Summary
  // ----------------------------------------------------------

  console.log("\n========================================");
  console.log("  SEED COMPLETE");
  console.log("========================================");
  console.log(`  Total unique products found:   ${products.length}`);
  console.log(`  Successfully inserted:         ${inserted}`);
  console.log(`  Skipped (duplicates / errors): ${skipped}`);
  console.log("========================================");

  // Show guessed products explicitly
  const guessed = products.filter(p => p.categoryGuessed);
  if (guessed.length > 0) {
    console.log("\n⚠️  GUESSED CATEGORIES (review recommended):");
    for (const p of guessed) {
      console.log(`  ⚠️  "${p.title}" → ${p.categorySlug} (assigned by fallback — please verify)`);
    }
    console.log();
  }

  // Show sample
  const { data: sample } = await supabase
    .from("products")
    .select("id, title, slug, is_new, is_bestseller, is_trending, category_id")
    .limit(5)
    .order("id", { ascending: true });

  console.log("\nSample of inserted products:");
  if (sample) {
    for (const s of sample) {
      console.log(`  [${s.id}] ${s.title} (slug: ${s.slug}) — new:${s.is_new} bs:${s.is_bestseller} tr:${s.is_trending} cat:${s.category_id}`);
    }
  }
}

main().catch((err) => {
  console.error("Seed script failed:", err);
  process.exit(1);
});
