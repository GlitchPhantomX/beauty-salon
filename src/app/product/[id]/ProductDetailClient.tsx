"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { IoIosStar } from "react-icons/io";
import WishlistButton from "@/components/WishlistButton";
import { FaMinus } from "react-icons/fa6";
import { FaPlus } from "react-icons/fa";
import { HiOutlineDotsVertical } from "react-icons/hi";
import { FaRegThumbsUp } from "react-icons/fa";
import { GoCommentDiscussion } from "react-icons/go";
import { useCart } from "@/context/CartContext";
import CardSliders from "@/components/CardSliders";

type ProductWithCategory = {
  id: number;
  title: string;
  slug: string;
  description: string;
  price: number;
  image_url: string;
  hover_image_url: string;
  rating: number;
  review_count: number;
  stock_quantity: number;
  is_new: boolean;
  is_bestseller: boolean;
  is_trending: boolean;
  categories: { name: string; slug: string } | null;
};

type Props = {
  product: ProductWithCategory;
};

const ProductDetailClient: React.FC<Props> = ({ product }) => {
  const [quantity, setQuantity] = useState(1);
  const { dispatch } = useCart();
  const [showPopup, setShowPopup] = useState(false);

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.max(1, Number(e.target.value));
    setQuantity(value);
  };

  const handleAddToCart = () => {
    dispatch({
      type: "ADD_TO_CART",
      payload: {
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image_url,
        quantity,
      },
    });
    setShowPopup(true);
    setTimeout(() => setShowPopup(false), 3000);
  };

  const categoryName = product.categories?.name ?? null;

  return (
    <section className="w-full min-h-screen relative top-[160px] pb-20">
      {/* Breadcrumb */}
      <div className="max-w-[980px] mx-auto px-4">
        <div className="flex justify-between items-center h-[25px]">
          <h3 className="text-[16px] md:text-[18px] text-black font-lato">
            Home/
            <span className="opacity-25">{product.title}</span>
          </h3>
          <div className="w-[120px] h-[25px] hidden sm:flex justify-center items-center gap-2">
            <Image
              src="/DropDownvector.svg"
              alt="prev"
              height={25}
              width={25}
              className="rotate-180 opacity-25"
            />
            <span className="text-[16px] md:text-[18px] font-lato text-black opacity-25">Prev</span>
            <span className="text-black font-lato">|</span>
            <span className="text-[16px] md:text-[18px] font-lato text-black">Next</span>
            <Image src="/DropDownvector.svg" alt="next" height={25} width={25} />
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-[40px] md:mt-[70px]">
          {/* Left — Image */}
          <div className="border-[1.5px] border-gray-400 flex flex-col justify-between max-w-[450px]">
            <Image
              src={product.image_url}
              alt={product.title}
              height={450}
              width={450}
              className="w-full h-auto"
              priority
            />
            <p className="px-6 py-4 font-lato text-[16px] lg:text-[18px] text-black tracking-wide hidden md:block">
              {product.description || "I am a product description. This is a great place to sell your product and grab buyers attention."}
            </p>
          </div>

          {/* Right — Details */}
          <div className="flex flex-col">
            <h1 className="text-[22px] font-lato text-[#575757]">
              {product.title}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mt-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <IoIosStar key={star} className="w-[14px] h-[14px] text-[#735555]" />
                ))}
              </div>
              <p className="text-[14px] font-lato text-[#5e5e5e]">
                {product.rating} | {product.review_count} reviews
              </p>
            </div>

            {categoryName && (
              <span className="text-[14px] font-lato text-[#5e5e5e] mt-1">
                Category: {categoryName}
              </span>
            )}

            <span className="text-[14px] font-lato text-black mt-2">SKU:00{product.id}</span>
            <p className="font-lato text-[18px] text-[#575757] mt-3">${product.price}</p>

            {/* Quantity */}
            <div className="flex flex-col mt-6">
              <label htmlFor="quantity" className="text-[18px] font-lato text-black">
                Quantity
              </label>
              <input
                id="quantity"
                type="number"
                value={quantity}
                min={1}
                onChange={handleQuantityChange}
                className="w-[50px] h-[30px] text-[16px] font-lato text-black border border-gray-300 px-2 mt-1"
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-col gap-3 mt-8">
              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-black text-white h-[42px] hover:bg-white hover:text-black transition-all duration-300 ease-in-out font-lato text-[16px]"
                >
                  Add to Cart
                </button>
                <WishlistButton
                  productId={product.id}
                  className="w-[42px] h-[42px] bg-white border-[1px] border-gray-400 hover:bg-gray-100 transition-colors"
                />
              </div>
              <button className="w-full bg-black text-white h-[42px] hover:bg-white hover:text-black transition-all duration-300 ease-in-out font-lato text-[16px]">
                Buy Now
              </button>
            </div>

            {/* Accordion Sections */}
            <div className="mt-12">
              <div className="flex justify-between items-center border-b border-gray-400 py-3">
                <h2 className="font-lato text-[18px] text-black">PRODUCT INFO</h2>
                <FaMinus className="text-[12px] text-gray-400" />
              </div>
              <p className="font-lato text-[16px] text-black py-4">
                I am a product detail. I am a great place to add more information about your product such as sizing, material, care and cleaning instructions.
              </p>

              <div className="flex justify-between items-center border-b border-gray-400 py-3">
                <h2 className="font-lato text-[16px] md:text-[18px] text-black uppercase">
                  Return & Refund Policy
                </h2>
                <FaPlus className="text-[12px] text-gray-400" />
              </div>

              <div className="flex justify-between items-center border-b border-gray-400 py-3">
                <h2 className="font-lato text-[16px] md:text-[18px] text-black uppercase">
                  Shipping Info
                </h2>
                <FaPlus className="text-[12px] text-gray-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="flex lg:flex-row flex-col-reverse justify-between mt-16">
          <div className="flex flex-col gap-4">
            <h2 className="text-[22px] font-lato text-black">Reviews</h2>
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <IoIosStar key={star} className="w-[16px] h-[16px] text-[#735555]" />
                ))}
              </div>
              <span className="font-lato text-[20px] text-black">${product.price}</span>
            </div>
            <span className="font-lato text-[16px] text-black">
              Based on {product.review_count} review{product.review_count !== 1 ? "s" : ""}
            </span>
            <button className="bg-black text-white w-[200px] h-[35px] hover:bg-white hover:text-black transition-all duration-300 ease-in-out font-lato text-[16px]">
              Leave a Review
            </button>
          </div>

          {/* Star Breakdown */}
          <div className="flex flex-col gap-2">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="flex items-center gap-3">
                <span className="font-lato text-[16px] text-black w-16">{star} stars</span>
                <div
                  className={`h-[8px] ${star === 5 ? "bg-[#d19999]" : "bg-[#5e5e5e]"} flex-1 max-w-[350px]`}
                ></div>
                <span className="font-lato text-[16px] text-black w-4">{star === 5 ? "1" : "0"}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews Filter */}
        <div className="flex xsm:flex-row flex-col justify-between items-center mt-12">
          <span className="text-[16px] lg:text-[18px] font-lato text-black">
            {product.review_count} review{product.review_count !== 1 ? "s" : ""}
          </span>
          <div className="flex gap-6">
            <span className="text-[16px] lg:text-[18px] font-lato text-black flex items-center gap-1">
              Filter by rating: All Stars
              <Image src="/DropDownvector.svg" alt="filter" height={18} width={18} className="rotate-90" />
            </span>
            <span className="text-[16px] lg:text-[18px] font-lato text-black flex items-center gap-1">
              Sort by: Most Relevant
              <Image src="/DropDownvector.svg" alt="sort" height={18} width={18} className="rotate-90" />
            </span>
          </div>
        </div>

        <hr className="my-6" />

        {/* Sample Review */}
        <div className="max-w-[700px]">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="font-lato text-black text-[14px]">Bryce Callighan</span>
              <span className="text-black font-lato text-[30px] leading-none mb-2">.</span>
              <span className="font-lato text-black text-[14px]">Apr 22, 2022</span>
            </div>
            <HiOutlineDotsVertical className="w-[24px] h-[24px]" />
          </div>
          <div className="flex my-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <IoIosStar key={star} className="w-[14px] h-[14px] text-[#735555]" />
            ))}
          </div>
          <span className="text-[18px] font-lato text-black block mt-2">Pleasantly Surprised</span>
          <p className="text-[14px] font-lato text-black mt-2">
            A friend recommended this item for me a few weeks ago. Was a bit skeptical at first but all the
            great reviews convinced me to try it. Gotta say, I am glad I listened! The product was packaged
            well, arrived on time and the quality was great for this price range.
          </p>
          <p className="text-[14px] font-lato text-black mt-1">Will buy again.</p>
          <div className="flex items-center gap-4 mt-3">
            <p className="font-lato text-[14px] text-black">Was this helpful?</p>
            <button className="flex items-center gap-1 text-[14px] text-black font-lato">
              <FaRegThumbsUp /> Yes
            </button>
            <button className="flex items-center gap-1 text-[14px] text-black font-lato">
              <GoCommentDiscussion /> Reply
            </button>
          </div>
        </div>

        {/* You Might Also Like */}
        <div className="mt-16">
          <h2 className="font-lato text-black text-[20px] md:text-[22px] mb-4">
            You Might Also Like
          </h2>
          <CardSliders />
        </div>
      </div>

      {/* Add to Cart Popup */}
      {showPopup && (
        <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-[#735555] to-[#6b3a3a] text-white px-6 py-4 rounded-2xl shadow-2xl max-w-[300px] w-full z-50">
          <div className="flex flex-col items-center">
            <div className="mb-3">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-lg font-semibold mb-3">Item added to cart!</p>
            <Link href="/cart">
              <button className="bg-white text-black px-4 py-2 rounded-md hover:bg-[#735555] hover:text-white transition-all duration-300">
                View Cart
              </button>
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};

export default ProductDetailClient;
