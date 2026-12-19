"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabaseClient } from "@/lib/supabase/index";
import { toast } from "@/components/ui/toast";

const MAX_CAPTION = 2200;

const ImageIcon = () => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="m21 15-5-5L5 21" />
  </svg>
);

const BackIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const Page = () => {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [caption, setCaption] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isPosting, setIsPosting] = useState(false);

  const inputRef = useRef(null);
  const router = useRouter();
  const supabase = supabaseClient();

  // Clean up object URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const selectFile = (selected) => {
    if (!selected) return;
    if (!selected.type.startsWith("image/")) {
      toast.add({ type: "error", description: "Please choose an image file" });
      return;
    }
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleFile = (e) => selectFile(e.target.files?.[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    selectFile(e.dataTransfer.files?.[0]);
    e.target.files[0]
  };

  const removeImage = () => {
    setFile(null);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handlePost = async () => {
    if (!file || isPosting) return;
    setIsPosting(true);

    try {
      // Unique file name so uploads never overwrite each other
      const path = `images/${Date.now()}-${file.name.replace(/\s+/g, "_")}`;

      const { error: uploadError } = await supabase.storage
        .from("POST_IMAGES")
        .upload(path, file);
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from("POST_IMAGES").getPublicUrl(path);

      const { error: insertError } = await supabase.from("posts").insert({
        imageUrl: data.publicUrl,
        caption,
      });
      if (insertError) throw insertError;

      toast.add({ type: "success", description: "Post shared" });
      router.push("/");
    } catch (err) {
      console.error(err);
      toast.add({ type: "error", description: "Error, try again" });
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border bg-white dark:bg-neutral-900 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <button
            type="button"
            onClick={() => (file ? removeImage() : router.back())}
            className="p-1 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800"
            aria-label="Back"
          >
            <BackIcon />
          </button>
          <h1 className="text-base font-semibold">Create new post</h1>
          <Button
            variant="ghost"
            onClick={handlePost}
            disabled={!file || isPosting}
            className="font-semibold text-blue-500 hover:text-blue-600 disabled:opacity-40"
          >
            {isPosting ? "Sharing..." : "Share"}
          </Button>
        </div>

        <div className="flex flex-col md:flex-row">
          {/* Media area */}
          <div className="relative flex aspect-square w-full md:w-[60%] items-center justify-center bg-neutral-100 dark:bg-neutral-950">
            {previewUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white hover:bg-black/80"
                >
                  Remove
                </button>
              </>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex h-full w-full flex-col items-center justify-center gap-4 p-6 text-center transition-colors ${
                  isDragging ? "bg-blue-50 dark:bg-blue-950/30" : ""
                }`}
              >
                <div className="text-neutral-700 dark:text-neutral-300">
                  <ImageIcon />
                </div>
                <p className="text-xl font-light">Drag photos here</p>
                <Button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="bg-blue-500 text-white hover:bg-blue-600"
                >
                  Select from computer
                </Button>
              </div>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </div>

          {/* Caption area */}
          <div className="flex w-full flex-col md:w-[40%] md:border-l">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600" />
              <span className="text-sm font-semibold">you</span>
            </div>

            <Textarea
              placeholder="Write a caption..."
              value={caption}
              maxLength={MAX_CAPTION}
              onChange={(e) => setCaption(e.target.value)}
              className="min-h-[160px] flex-1 resize-none rounded-none border-0 px-4 text-sm shadow-none focus-visible:ring-0"
            />

            <div className="border-t px-4 py-2 text-right text-xs text-neutral-400">
              {caption.length}/{MAX_CAPTION.toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;