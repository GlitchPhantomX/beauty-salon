/**
 * Verify Script — Check seed results.
 *
 * Usage:
 *   npx tsx scripts/verify.ts
 */

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { createAdminClient } from "../src/lib/supabase/admin";

async function main() {
  const supabase = createAdminClient();

  // 1. Total products
  const { count: total } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true });
  console.log(`\n📦 Total products: ${total ?? 0}`);

  // 2. Products with null category
  const { data: noCat, count: noCatCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .is("category_id", null);
  console.log(`❌ Products with category_id = null: ${noCatCount ?? 0}`);

  // 3. Products per category
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, slug");

  if (categories) {
    console.log(`\n📊 PRODUCTS PER CATEGORY:`);
    for (const cat of categories) {
      const { count } = await supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("category_id", cat.id);
      console.log(`  ${cat.name} (${cat.slug}): ${count ?? 0} products`);
    }
  }

  // 4. Flag breakdown
  console.log(`\n🏷️  FLAGS BREAKDOWN:`);
  for (const flag of ["is_new", "is_bestseller", "is_trending"]) {
    const { count } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq(flag, true);
    console.log(`  ${flag}: ${count ?? 0} products`);
  }

  // 5. List all products (id, title, category, flags)
  console.log(`\n📋 ALL PRODUCTS:`);
  const { data: products } = await supabase
    .from("products")
    .select("id, title, category_id, is_new, is_bestseller, is_trending, price, rating, review_count")
    .order("id", { ascending: true });

  if (products) {
    for (const p of products) {
      const catName = categories?.find(c => c.id === p.category_id)?.name ?? "NONE";
      const flags = [
        p.is_new ? "new" : "",
        p.is_bestseller ? "bs" : "",
        p.is_trending ? "tr" : "",
      ].filter(Boolean).join(",") || "-";
      console.log(`  [${String(p.id).padStart(2, " ")}] ${p.title.padEnd(38, " ")} | ${catName.padEnd(5, " ")} | $${p.price} | ⭐${p.rating} (${p.review_count}) | ${flags}`);
    }
  }

  console.log(`\n✅ VERIFICATION COMPLETE`);
}

main().catch((err) => {
  console.error("Verify script failed:", err);
  process.exit(1);
});
