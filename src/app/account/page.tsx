"use client";

import React, { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { FaUser, FaEnvelope, FaSignOutAlt } from "react-icons/fa";
import AOS from "aos";
import "aos/dist/aos.css";

const AccountPage = () => {
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    AOS.init({
      duration: 1000,
      easing: "ease",
      once: true,
      anchorPlacement: "top-bottom",
    });
  }, []);

  if (loading) {
    return (
      <section className="relative top-[200px] h-[500px] flex justify-center">
        <div className="animate-pulse text-[#735555] text-[20px] font-playfair">
          Loading...
        </div>
      </section>
    );
  }

  const fullName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";

  return (
    <section className="relative top-[200px] min-h-[600px] pb-20">
      <h1
        data-aos="flip-up"
        data-aos-delay="200"
        className="font-playfair text-[#735555] text-[32px] md:text-5xl font-bold text-center mb-12"
      >
        My Account
      </h1>

      <div className="w-[300px] md:w-[424px] mx-auto bg-white border-[1px] border-gray-300 shadow-2xl shadow-[#E0E0E0]">
        <div className="p-8">
          {/* Avatar */}
          <div
            data-aos="fade-right"
            data-aos-delay="200"
            className="w-[80px] h-[80px] rounded-full bg-[#735555] flex items-center justify-center mx-auto mb-6"
          >
            <span className="text-white text-[32px] font-bold font-playfair">
              {fullName.charAt(0).toUpperCase()}
            </span>
          </div>

          {/* User Info */}
          <div className="space-y-4">
            <div
              data-aos="fade-right"
              data-aos-delay="200"
              className="flex items-center gap-[10px] pl-[14px] h-[44px] border-[#E0E0E0] border-[1px]"
            >
              <FaUser className="h-[20px] w-[20px] text-[#735555]" />
              <span className="text-[14px] md:text-[16px] font-normal text-[#4F4F4F] font-helvetica">
                {fullName}
              </span>
            </div>

            <div
              data-aos="fade-right"
              data-aos-delay="200"
              className="flex items-center gap-[10px] pl-[14px] h-[44px] border-[#E0E0E0] border-[1px]"
            >
              <FaEnvelope className="h-[20px] w-[20px] text-[#735555]" />
              <span className="text-[14px] md:text-[16px] font-normal text-[#4F4F4F] font-helvetica">
                {user?.email}
              </span>
            </div>
          </div>

          {/* Logout Button */}
          <button
            data-aos="fade-up"
            data-aos-delay="300"
            onClick={logout}
            className="w-full h-[44px] mt-8 bg-[#735555] text-white hover:bg-[#ffffff] hover:text-[#735555] hover:border-[1px] hover:border-[#735555] transition-all duration-300 ease-in-out font-helvetica text-[14px] md:text-[16px] font-normal flex justify-center items-center gap-2"
          >
            <FaSignOutAlt className="h-[18px] w-[18px]" />
            Logout
          </button>
        </div>
      </div>
    </section>
  );
};

export default AccountPage;
