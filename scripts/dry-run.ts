/**
 * DRY-RUN — Analyse data/data.ts deduplication without writing to Supabase.
 *
 * Usage:
 *   npx tsx scripts/dry-run.ts
 *
 * This shows:
 *   - Every unique product after dedup
 *   - Which source arrays contributed to it
 *   - What category / flags it will get
 *   - Products that would have category_id = null
 *   - Products that have duplicate titles across arrays
 */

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

type SourceTag = "bestSeller" | "trending" | "bestSellerPage" | "new" | "face" | "eyes" | "lips" | "shopall";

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

interface OverwriteEvent {
  field: string;
  from_value: string;
  to_value: string;
  triggered_by: SourceTag;
}

interface TrackedProduct {
  title: string;
  image: string;
  hoverImage: string;
  price: number;
  rating: number;
  reviewCount: number;
  categorySlug: string | null;
  isNew: boolean;
  isBestseller: boolean;
  isTrending: boolean;
  sources: SourceTag[];
  overwrites: OverwriteEvent[];  // track when "highest review_count" changes values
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

// ---- Build deduplicated map ----

const seen = new Map<string, TrackedProduct>();

function addOrMerge(items: RawProduct[], source: SourceTag, config: {
  categorySlug: string | null;
  markNew: boolean;
  markBestseller: boolean;
  markTrending: boolean;
}) {
  for (const item of items) {
    const existing = seen.get(item.title);
    const hoverImg = item.img || item.image;

    if (existing) {
      // Track source
      if (!existing.sources.includes(source)) existing.sources.push(source);

      // Merge flags
      if (config.markNew || item.latest === "New" || item.new === "New") existing.isNew = true;
      if (config.markBestseller) existing.isBestseller = true;
      if (config.markTrending) existing.isTrending = true;

      // Highest review_count wins (more reviews = more reliable data)
      const incomingReviewCount = parseReviewCount(item.reviews);
      if (incomingReviewCount > existing.reviewCount) {
        existing.overwrites.push({
          field: "rating",
          from_value: `${existing.rating} (${existing.reviewCount} reviews)`,
          to_value: `${item.ratingNum} (${incomingReviewCount} reviews)`,
          triggered_by: source,
        });
        existing.overwrites.push({
          field: "review_count",
          from_value: `${existing.reviewCount}`,
          to_value: `${incomingReviewCount}`,
          triggered_by: source,
        });
        existing.rating = item.ratingNum;
        existing.reviewCount = incomingReviewCount;
      }

      // Update category if not yet set
      if (!existing.categorySlug && config.categorySlug) {
        existing.categorySlug = config.categorySlug;
      }

      // Update hover image if we don't have a distinct one
      if (existing.hoverImage === existing.image && hoverImg !== existing.image) {
        existing.hoverImage = hoverImg;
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
        isNew: isNewFlag,
        isBestseller: config.markBestseller,
        isTrending: config.markTrending,
        sources: [source],
        overwrites: [],
      });
    }
  }
}

// Process category arrays FIRST (they set categories)
// Then feature arrays (they add flags)
// Then shopall last (catch-all)
addOrMerge(faceData, "face", { categorySlug: "face", markNew: true, markBestseller: false, markTrending: false });
addOrMerge(eyesData, "eyes", { categorySlug: "eyes", markNew: true, markBestseller: false, markTrending: false });
addOrMerge(lipsData, "lips", { categorySlug: "lips", markNew: true, markBestseller: false, markTrending: false });
addOrMerge(bestSellerData, "bestSeller", { categorySlug: null, markNew: false, markBestseller: true, markTrending: false });
addOrMerge(bestSellerPageData, "bestSellerPage", { categorySlug: null, markNew: false, markBestseller: true, markTrending: false });
addOrMerge(trendingData, "trending", { categorySlug: null, markNew: false, markBestseller: false, markTrending: true });
addOrMerge(newData, "new", { categorySlug: null, markNew: true, markBestseller: false, markTrending: false });
addOrMerge(shopallData, "shopall", { categorySlug: null, markNew: false, markBestseller: false, markTrending: false });

// ---- Keyword-based auto-categorization ----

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
  if (lower === "sculpting makeup") {
    return { slug: "face", isGuess: true };
  }
  return { slug: null, isGuess: false };
}

// Apply auto-categorization
let autoCatCount = 0;
let guessCount = 0;
for (const product of seen.values()) {
  if (!product.categorySlug) {
    const result = autoCategorize(product.title);
    if (result.slug) {
      product.categorySlug = result.slug;
      if (result.isGuess) guessCount++;
      autoCatCount++;
    }
  }
}

const products = Array.from(seen.values());

// ---- Print results ----

console.log("=".repeat(100));
console.log("  DRY-RUN: data/data.ts → Supabase migration analysis");
console.log("=".repeat(100));
console.log(`\nTotal source products across all arrays: ${
  bestSellerData.length + trendingData.length + bestSellerPageData.length +
  newData.length + faceData.length + eyesData.length + lipsData.length +
  shopallData.length
}`);
console.log(`Unique products (after dedup by title):  ${products.length}`);
console.log(`Duplicates merged:                        ${
  (bestSellerData.length + trendingData.length + bestSellerPageData.length +
  newData.length + faceData.length + eyesData.length + lipsData.length +
  shopallData.length) - products.length
}`);

// ---- Products with category_id = null (after auto-categorization) ----
const noCategory = products.filter(p => !p.categorySlug);
console.log(`\n${"─".repeat(100)}`);
console.log(`  🏷️  CATEGORIZATION SUMMARY`);
console.log(`${"─".repeat(100)}`);
console.log(`  Auto-categorized by keyword: ${autoCatCount} products`);
if (guessCount > 0) {
  console.log(`  ⚠️  Manual guess (review):    ${guessCount} product`);
}
console.log(`  Uncategorized (null):        ${noCategory.length} products`);
console.log();
if (noCategory.length > 0) {
  for (const p of noCategory) {
    console.log(`  ❌ "${p.title}" — no keywords matched: [${p.sources.join(", ")}]`);
  }
} else {
  console.log(`  ✓ All 31 products have a category assigned!`);
}

// ---- Products appearing in multiple arrays ----
const multiSource = products.filter(p => p.sources.length > 1);
console.log(`\n${"─".repeat(100)}`);
console.log(`  🔗 PRODUCTS FROM MULTIPLE ARRAYS (merged): ${multiSource.length}`);
console.log(`${"─".repeat(100)}`);
for (const p of multiSource) {
  console.log(`  • "${p.title}"`);
  console.log(`    Sources: [${p.sources.join(", ")}]`);
  console.log(`    Final values: category=${p.categorySlug || "null"} | isNew=${p.isNew} | isBestseller=${p.isBestseller} | isTrending=${p.isTrending}`);
}

// ---- Products whose rating/review_count changed due to "max reviews" rule ----
const changed = products.filter(p => p.overwrites.length > 0);
if (changed.length > 0) {
  console.log(`\n${"─".repeat(100)}`);
  console.log(`  🔄 PRODUCTS CHANGED BY "HIGHEST REVIEWS WIN" RULE: ${changed.length}`);
  console.log(`${"─".repeat(100)}`);
  for (const p of changed) {
    console.log(`  • "${p.title}"`);
    for (const ow of p.overwrites) {
      console.log(`    ${ow.field}: ${ow.from_value} → ${ow.to_value}  (triggered by ${ow.triggered_by})`);
    }
  }
} else {
  console.log(`\n  ✓ No products were changed by the "highest reviews win" rule.`);
}

// ---- Category breakdown ----
console.log(`\n${"─".repeat(100)}`);
console.log(`  📊 BREAKDOWN BY CATEGORY`);
console.log(`${"─".repeat(100)}`);
const byCat = new Map<string, number>();
for (const p of products) {
  const key = p.categorySlug || "uncategorized";
  byCat.set(key, (byCat.get(key) || 0) + 1);
}
for (const [cat, count] of byCat) {
  console.log(`  ${cat}: ${count} products`);
}

// ---- Flags breakdown ----
console.log(`\n${"─".repeat(100)}`);
console.log(`  🏷️  BREAKDOWN BY FLAGS`);
console.log(`${"─".repeat(100)}`);
console.log(`  is_new:        ${products.filter(p => p.isNew).length} products`);
console.log(`  is_bestseller: ${products.filter(p => p.isBestseller).length} products`);
console.log(`  is_trending:   ${products.filter(p => p.isTrending).length} products`);

// ---- Full product list ----
console.log(`\n${"─".repeat(100)}`);
console.log(`  📋 FULL PRODUCT LIST (${products.length} total)`);
console.log(`${"─".repeat(100)}`);
for (const p of products) {
  const slug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  console.log(`  [${slug}]`);
  console.log(`    Title:     "${p.title}"`);
  console.log(`    Price:     $${p.price}`);
  console.log(`    Rating:    ${p.rating} (${p.reviewCount} reviews)`);
  console.log(`    Image:     ${p.image}`);
  console.log(`    Hover:     ${p.hoverImage}`);
  console.log(`    Category:  ${p.categorySlug || "(none)"}`);
  console.log(`    Flags:     ${["isNew","isBestseller","isTrending"].filter(f => (p as any)[f]).join(", ") || "(none)"}`);
  console.log(`    Sources:   [${p.sources.join(", ")}]`);
  console.log();
}
