"use client";

import React, { useState } from "react";
import { FaEnvelope } from "react-icons/fa";
import { useAuth } from "@/context/AuthContext";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const result = await resetPassword(email);
    if (result.error) {
      setError(result.error);
    } else {
      setMessage("Check your email for the password reset link.");
    }
    setLoading(false);
  };

  return (
    <section className="relative top-[100px] h-[600px]">
      <div className="w-[300px] md:w-[424px] absolute md:top-[100px] md:left-[530px] left-[50px] bg-white border-[1px] border-gray-300 shadow-2xl shadow-[#E0E0E0] p-8">
        <h1 className="text-[18px] md:text-[20px] font-bold font-helvetica text-[#333333] mb-8">
          Reset Password
        </h1>

        {message && (
          <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-[14px] font-helvetica text-green-700">{message}</p>
          </div>
        )}

        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-[14px] font-helvetica text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="w-full h-[44px] flex justify-start items-center gap-[10px] pl-[14px] border-[#E0E0E0] border-[1px]">
            <FaEnvelope className="md:h-[24px] md:w-[24px] w-[20px] h-[20px] text-[#735555]" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border-none outline-none text-[12px] md:text-[16px] font-normal text-[#4F4F4F] font-helvetica w-full"
              placeholder="Your Email Address"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[35px] md:h-[44px] mt-6 bg-[#735555] text-white hover:bg-[#ffffff] hover:text-[#735555] hover:border-[1px] hover:border-[#735555] transition-all duration-300 ease-in-out font-helvetica text-[14px] md:text-[16px] font-normal flex justify-center items-center disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default ForgotPassword;
