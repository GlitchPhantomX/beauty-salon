"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function useWishlist() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  // Fetch wishlist when user changes
  useEffect(() => {
    const fetchWishlist = async () => {
      setLoading(true);
      if (!user) {
        setWishlist(new Set());
        setLoading(false);
        return;
      }

      const wishlistQuery = supabase.from("wishlist") as any;
      const { data } = await wishlistQuery
        .select("product_id")
        .eq("user_id", user.id);

      if (data) {
        setWishlist(new Set(data.map((item: { product_id: number }) => item.product_id)));
      }
      setLoading(false);
    };

    fetchWishlist();
  }, [user, supabase]);

  const isInWishlist = useCallback(
    (productId: number) => wishlist.has(productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    async (productId: number) => {
      if (!user) {
        router.push("/login");
        return;
      }

      // Optimistic update
      const wasInList = wishlist.has(productId);
      const newSet = new Set(wishlist);
      if (wasInList) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      setWishlist(newSet);

      // Sync to Supabase
      const wishlistTable = supabase.from("wishlist") as any;
      const { error } = wasInList
        ? await wishlistTable
            .delete()
            .eq("user_id", user.id)
            .eq("product_id", productId)
        : await wishlistTable
            .insert({ user_id: user.id, product_id: productId });

      if (error) {
        // Rollback on failure
        setWishlist(wishlist);
      }
    },
    [user, wishlist, router, supabase]
  );

  return { wishlist, isInWishlist, toggleWishlist, loading };
}
