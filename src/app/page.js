"use client";

import { supabaseClient } from "@/lib/supabase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useEffect, useState } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { formatDistanceToNowStrict } from "date-fns";
import { toast } from "@/components/ui/toast";
import { responseCookiesToRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { resolve } from "styled-jsx/css";

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);

  const supabase = supabaseClient();
  const router = useRouter();

  const getPosts = async () => {
    const response = await supabase
      .from("posts")
      .select("*, profile(username, profileImage), comments(count) ,  like(userId)");
    setPosts(response.data);
  };
  const  getcurrentUser = async () => {
  const response = await supabase.auth.getUser()
  setCurrentUserId(response.data.user.id)
  }

  useEffect(() => {
    getPosts();
    getcurrentUser();
  }, []);

  const redirectCommentPage = (postId) => {
    router.push(`/comment/${postId}`);
  };

  const toggleLike = async (postId, likedUserIds) => {
    const userIds = likedUserIds.map((user) => user.userId)
    const isLiked = userIds.includes(currentUserId)

    if(isLiked) {
      const response = await supabase.from("like").delete().eq('userId', currentUserId)
      if(response.success) {
        toast.add({ type: "success", description: "removed"});
      }else{
        toast.add({ type: "error", description: "please try again"});
      } 
    } else {
     const response = await supabase.from("like").insert({
      postId
     })
           if(response.success) {
        toast.add({ type: "success", description: "liked"});
      }else{
        toast.add({ type: "error", description: "please try again"});
      }
    }
    await getPosts()
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 text-gray-900">
      <div className="mx-auto flex w-full max-w-[470px] flex-col gap-5">
        {posts.map((post) => {
          return (
            <article
              key={post.id}
              className="overflow-hidden border-y border-gray-200 bg-white sm:rounded-2xl sm:border sm:shadow-sm"
            >
              {/* Header */}
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 p-[2px]">
                  <Avatar className="h-9 w-9 border-2 border-white">
                    <AvatarImage
                      src={post.profile?.profileImage}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-gray-200 text-xs font-medium uppercase">
                      {post.profile?.username?.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex min-w-0 items-center gap-2 text-sm">
                  <span className="truncate font-semibold">{post.profile?.username}</span>
                  <span className="text-gray-300">•</span>
                  <span className="shrink-0 text-xs text-gray-500">
                    {formatDistanceToNowStrict(new Date(post.created_at), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </div>

              {/* Content text (if any) */}
              {post.content && (
                <div className="px-4 pb-3 text-sm leading-relaxed">{post.content}</div>
              )}

              {/* Image */}
              <img
                src={post.imageUrl}
                alt={post.caption || "post image"}
                className="aspect-[4/5] w-full bg-gray-100 object-cover"
              />

              {/* Actions */}
              <div className="flex items-center gap-5 px-4 pt-3">
                <div className="flex items-center gap-1.5">
                  <Heart
                    onClick={() => toggleLike(post.id, post.like)}
                    className={`h-6 w-6 cursor-pointer -scale-x-100 transition hover:opacity-60 active:-scale-x-125 active:scale-y-125 ${
                      post.like.map((user) => user.userId).includes(currentUserId)
                        ? "text-red-500"
                        : "text-gray-900"
                    }`}
                    fill={post.like.map((user) => user.userId).includes(currentUserId) ? "currentColor" : "none"}
                    strokeWidth={1.75}
                  />
                  <span className="text-sm font-semibold">
                    {post.like.length} {post.like.length < 1 ? "like" : "likes"}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <MessageCircle
                    className="h-6 w-6 -scale-x-100 cursor-pointer transition hover:opacity-60"
                    strokeWidth={1.75}
                    onClick={() => redirectCommentPage(post.id)}
                  />
                  <span className="text-sm font-semibold">
                    {post.comments?.[0]?.count ?? 0}
                  </span>
                </div>
              </div>

              {/* Caption */}
              <div className="break-words px-4 pt-2 text-sm leading-relaxed">
                <span className="mr-2 font-semibold">{post.profile?.username}</span>
                {post.caption}
              </div>

              {/* View comments link */}
              <button
                onClick={() => redirectCommentPage(post.id)}
                className="cursor-pointer px-4 pb-4 pt-1 text-sm text-gray-500 hover:text-gray-700"
              >
                View all {post.comments?.[0]?.count ?? 0} comments
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}