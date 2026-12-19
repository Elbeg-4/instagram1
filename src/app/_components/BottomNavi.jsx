"use client";

import { supabaseClient } from "@/lib/supabase/index"
import Link from "next/link";
import { useEffect, useState } from "react";
import { House, Search, SquarePlus, CircleUserRound } from "lucide-react";


export const BottomNavi = () => {

    const supabase = supabaseClient();
    const [currentUserId, setCurrentUserId] = useState();

    const getCurrentProfile = async () => {
        const response = await supabase.auth.getUser();
        setCurrentUserId(response.data.user.id);
    };
    useEffect(() => {
        getCurrentProfile();
    }, []);

    const linkClass = "flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-gray-600 transition hover:text-black active:scale-90";

    return(
        <nav className="fixed bottom-0 right-0 left-0 z-50 border-t border-gray-200 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
            <div className="mx-auto flex h-16 max-w-[470px]">
                <Link href={"/"} className={linkClass}>
                    <House className="h-6 w-6" strokeWidth={1.75} />
                    <span>Home</span>
                </Link>
                <Link href={"/create-post"} className={linkClass}>
                    <SquarePlus className="h-6 w-6" strokeWidth={1.75} />
                    <span>Post</span>
                </Link>
                <Link href={"/search"} className={linkClass}>
                    <Search className="h-6 w-6" strokeWidth={1.75} />
                    <span>Search</span>
                </Link>
                <Link href={`/profile/${currentUserId}`} className={linkClass}>
                    <CircleUserRound className="h-6 w-6" strokeWidth={1.75} />
                    <span>Profile</span>
                </Link>
            </div>
        </nav>
    );
};