"use client";

import { supabaseClient } from "@/lib/supabase";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { formatDistanceToNowStrict } from "date-fns";

const Page = () => {
  const params = useParams();
  const postId = params.postId;
  const supabase = supabaseClient();
  const [comment, setComment] = useState("");
  const [postComments, setPostComments] = useState([]);

  const getPostComments = async () => {
    const { data, error } = await supabase
      .from("comments")
      .select("*, profile(username, profileImage)")
      .eq("postId", postId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }
    setPostComments(data ?? []);
  };

  const addComment = async () => {
    if (!comment.trim()) return;

    const { error } = await supabase.from("comments").insert({
      postId: postId,
      content: comment,
    });

    if (error) {
      console.error(error);
      return;
    }
    setComment("");
    getPostComments();
  };

  useEffect(() => {
    getPostComments();
  }, [postId]);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col bg-white">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b bg-white py-3 text-center">
        <h1 className="text-base font-semibold">Comments</h1>
      </div>

      {/* Comments list */}
      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4 pb-24">
        {postComments.length === 0 && (
          <div className="mt-20 text-center">
            <p className="text-xl font-bold">No comments yet.</p>
            <p className="mt-1 text-sm text-gray-500">
              Start the conversation.
            </p>
          </div>
        )}

        {postComments.map((c) => (
          <div key={c.id} className="flex items-start gap-3">
            <Avatar className="h-9 w-9 shrink-0">
              <AvatarImage
                src={c.profile?.profileImage}
                className="object-cover"
              />
              <AvatarFallback className="bg-gray-200 text-xs font-medium uppercase">
                {c.profile?.username?.slice(0, 2)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="break-words text-sm leading-snug">
                <span className="mr-2 font-semibold">
                  {c.profile?.username}
                </span>
                {c.content}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {formatDistanceToNowStrict(new Date(c.created_at), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Add comment bar */}
      <div className="fixed bottom-0 left-1/2 z-10 w-full max-w-xl -translate-x-1/2 border-t bg-white px-4 py-3">
        <div className="flex items-center gap-3 rounded-full border px-4 py-1">
          <Input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment..."
            className="h-9 flex-1 border-none px-0 text-sm shadow-none focus-visible:ring-0"
          />
          <Button
            onClick={addComment}
            disabled={!comment.trim()}
            variant="ghost"
            className="h-auto p-0 text-sm font-semibold text-blue-500 hover:bg-transparent hover:text-blue-700 disabled:text-blue-300"
          >
            Post
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Page;