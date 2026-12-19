
"use client";

import { useState } from "react";
import { supabaseClient } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const Page = () => {
  const router = useRouter();
  const supabase = supabaseClient();

  const [userInfo, setUserInfo] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUserInfo = (event) => {
    setUserInfo({
      ...userInfo,
      [event.target.name]: event.target.value,
    });
  };

  const login = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email: userInfo.email,
      password: userInfo.password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push("/");
  };

  return (
    <main className="min-h-screen bg-[#fafafa] flex items-center justify-center px-4">

      <div className="w-full max-w-[350px]">

        {/* Login Card */}
        <div className="bg-white border border-gray-200 px-10 py-10 text-center">

          {/* Logo */}
          <h1 className="text-4xl font-bold tracking-tight mb-9 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 bg-clip-text text-transparent">
            Instagram
          </h1>

          <form onSubmit={login} className="space-y-3">

            {/* Email */}
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={userInfo.email}
              onChange={handleUserInfo}
              required
              className="w-full h-11 px-3 text-xs bg-[#fafafa] border border-gray-300 rounded-sm outline-none focus:border-gray-500"
            />

            {/* Password */}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={userInfo.password}
                onChange={handleUserInfo}
                required
                className="w-full h-11 px-3 pr-16 text-xs bg-[#fafafa] border border-gray-300 rounded-sm outline-none focus:border-gray-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {/* Error */}
            {error && (
              <p className="text-red-500 text-xs py-1">
                {error}
              </p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0095f6] hover:bg-[#1877f2] disabled:opacity-50 text-white font-semibold text-sm py-2.5 rounded-lg transition mt-3"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>

          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="h-px bg-gray-300 flex-1" />
            <span className="text-xs font-semibold text-gray-400">
              OR
            </span>
            <div className="h-px bg-gray-300 flex-1" />
          </div>

          {/* Forgot Password */}
          <button
            onClick={() => router.push("/forgot-password")}
            className="text-xs text-[#00376b] hover:underline"
          >
            Forgot password?
          </button>

        </div>

        {/* Sign Up */}
        <div className="bg-white border border-gray-200 mt-3 py-6 text-center">
          <p className="text-sm text-gray-700">
            Don't have an account?{" "}
            <button
              onClick={() => router.push("/sign-up")}
              className="text-[#0095f6] font-semibold"
            >
              Sign up
            </button>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          © 2026 Instagram-inspired login
        </p>

      </div>
    </main>
  );
};

export default Page;
