"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { supabaseClient } from "@/lib/supabase/index";

const supabase = supabaseClient();

const inputClass =
  "h-10 rounded-sm border border-gray-300 bg-gray-50 px-3 text-sm placeholder:text-gray-500 focus-visible:border-gray-400 focus-visible:ring-0";

const Page = () => {
  const router = useRouter();
  const [userInfo, setUserInfo] = useState({ email: "", username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUserInfo = (event) => {
    const { name, value } = event.target;
    setUserInfo((prev) => ({ ...prev, [name]: value }));
  };

  const isValid =
    userInfo.email.trim() !== "" &&
    userInfo.username.trim().length >= 3 &&
    userInfo.password.length >= 6;

  const signup = async (event) => {
    event.preventDefault();
    if (!isValid || loading) return;
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email: userInfo.email.trim(),
      password: userInfo.password,
    });

    if (error || !data?.user) {
      toast.add({
        title: "Try again",
        description: error?.message ?? "Could not create account",
        type: "error",
      });
      setLoading(false);
      return;
    }

    const { error: profileError } = await supabase.from("profile").insert({
      id: data.user.id,
      username: userInfo.username.trim(),
    });

    if (profileError) {
      toast.add({
        title: "Try again",
        description: profileError.message,
        type: "error",
      });
      setLoading(false);
      return;
    }

    toast.add({ title: "Welcome", description: "User created" });

    // With email confirmation enabled there is no session yet
    if (data.session) router.push("/");
    else toast.add({ description: "Check your email to confirm your account" });

    setLoading(false);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-10 sm:bg-gray-50">
      <div className="w-full max-w-[350px] space-y-3">
        {/* Main card */}
        <div className="border-gray-300 bg-white px-8 pb-6 pt-10 sm:border">
          <h1 className="mb-3 text-center text-3xl font-semibold italic tracking-tight">
            Your App
          </h1>
          <p className="mb-5 text-center text-base font-semibold text-gray-500">
            Sign up to see photos and videos from your friends.
          </p>

          <div className="mb-4 flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-300" />
            <span className="text-xs font-semibold uppercase text-gray-500">or</span>
            <div className="h-px flex-1 bg-gray-300" />
          </div>

          <form onSubmit={signup} className="space-y-2">
            <Input
              placeholder="Email"
              name="email"
              type="email"
              autoComplete="email"
              onChange={handleUserInfo}
              value={userInfo.email}
              className={inputClass}
            />
            <Input
              placeholder="Username"
              name="username"
              type="text"
              autoComplete="username"
              onChange={handleUserInfo}
              value={userInfo.username}
              className={inputClass}
            />
            <div className="relative">
              <Input
                placeholder="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                onChange={handleUserInfo}
                value={userInfo.password}
                className={`${inputClass} pr-10`}
              />
              {userInfo.password && (
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              )}
            </div>

            <p className="py-3 text-center text-xs text-gray-500">
              Username must be at least 3 characters and password at least 6.
            </p>

            <Button
              type="submit"
              disabled={!isValid || loading}
              className="h-9 w-full rounded-lg bg-blue-500 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Sign up"}
            </Button>
          </form>
        </div>

        {/* Login card */}
        <div className="border-gray-300 bg-white py-5 text-center text-sm sm:border">
          Have an account?{" "}
          <Link href="/login" className="font-semibold text-blue-500">
            Log in
          </Link>
        </div>
      </div>
    </main>
  );
};

export default Page;