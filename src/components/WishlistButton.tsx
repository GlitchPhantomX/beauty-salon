"use client";

import React from "react";
import { GoHeart, GoHeartFill } from "react-icons/go";
import { useWishlist } from "@/lib/useWishlist";

type Props = {
  productId: number;
  className?: string;
  iconClassName?: string;
};

const WishlistButton: React.FC<Props> = ({
  productId,
  className = "",
  iconClassName = "",
}) => {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const inWishlist = isInWishlist(productId);

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      className={`flex items-center justify-center transition-all duration-300 ${className}`}
      aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
    >
      {inWishlist ? (
        <GoHeartFill
          className={`text-[#735555] ${iconClassName || "w-[25px] h-[28px]"}`}
        />
      ) : (
        <GoHeart
          className={`text-black hover:text-[#735555] transition-colors duration-300 ${iconClassName || "w-[25px] h-[28px]"}`}
        />
      )}
    </button>
  );
};

export default WishlistButton;
