"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import Link from "next/link";
import { GoHeart, GoHeartFill } from "react-icons/go";
import { IoIosStar } from "react-icons/io";
import AOS from "aos";
import "aos/dist/aos.css";

type WishlistProduct = {
  product_id: number;
  products: {
    id: number;
    title: string;
    price: number;
    image_url: string;
    rating: number;
    review_count: number;
    slug: string;
  } | null;
};

const WishlistPage = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AOS.init({
      duration: 1000,
      easing: "ease",
      once: true,
      anchorPlacement: "top-bottom",
    });
  }, []);

  useEffect(() => {
    const fetchWishlist = async () => {
      if (!user) return;
      const supabase = createClient();
      const { data } = await supabase
        .from("wishlist")
        .select("product_id, products(*)")
        .eq("user_id", user.id);

      if (data) setItems(data as WishlistProduct[]);
      setLoading(false);
    };
    fetchWishlist();
  }, [user]);

  const handleRemove = async (productId: number) => {
    if (!user) return;
    const wlTable = createClient().from("wishlist") as any;
    const { error } = await wlTable
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", productId);

    if (!error) {
      setItems((prev) => prev.filter((item) => item.product_id !== productId));
    }
  };

  return (
    <section className="relative top-[200px] min-h-[600px] pb-20">
      <h1
        data-aos="flip-up"
        data-aos-delay="200"
        className="font-playfair text-[#735555] text-[32px] md:text-5xl font-bold text-center mb-12"
      >
        My Wishlist
      </h1>

      {loading ? (
        <p className="text-center font-lato text-[#4F4F4F] text-[16px]">
          Loading...
        </p>
      ) : items.length === 0 ? (
        <div className="text-center">
          <p className="font-lato text-[#4F4F4F] text-[18px] mb-6">
            Your wishlist is empty.
          </p>
          <Link href="/shopall">
            <button className="bg-[#735555] text-white px-8 py-3 rounded-lg font-playfair hover:bg-white hover:border-[1px] hover:border-[#735555] hover:text-[#735555] transition duration-300">
              Shop Now
            </button>
          </Link>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) =>
            item.products ? (
              <div
                key={item.product_id}
                data-aos="flip-left"
                data-aos-delay="200"
                className="relative bg-white border border-gray-200 rounded-lg p-4 flex flex-col items-center group"
              >
                {/* Remove button */}
                <button
                  onClick={() => handleRemove(item.product_id)}
                  className="absolute top-2 right-2 z-10 w-8 h-8 flex items-center justify-center bg-white rounded-full shadow hover:scale-110 transition-transform"
                >
                  <GoHeartFill className="w-5 h-5 text-[#735555]" />
                </button>

                <Link href={`/product/${item.product_id}`}>
                  <Image
                    src={item.products.image_url}
                    alt={item.products.title}
                    width={200}
                    height={200}
                    className="w-[200px] h-[200px] object-cover hover:scale-110 transition-transform duration-300"
                  />
                </Link>

                <h3 className="text-[16px] font-lato font-medium text-black mt-3 text-center">
                  {item.products.title}
                </h3>
                <span className="font-lato text-[14px] text-[#5e5e5e]">
                  ${item.products.price}
                </span>
                <div className="flex items-center gap-1 mt-1">
                  <IoIosStar className="w-[14px] h-[14px] text-[#735555]" />
                  <span className="text-[12px] font-lato text-[#5e5e5e]">
                    {item.products.rating} ({item.products.review_count})
                  </span>
                </div>
              </div>
            ) : null
          )}
        </div>
      )}
    </section>
  );
};

export default WishlistPage;
