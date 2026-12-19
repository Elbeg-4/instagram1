"use client";

import { supabaseClient } from "@/lib/supabase/index";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { EditProfileDialog } from "./_components/EditProfileDialog";

const supabase = supabaseClient();

const AVATAR_COLUMNS = ["profileImage", "profileImg", "profilePicture", "avatarUrl", "avatar_url", "profile_image", "image", "avatar"];
const POST_IMAGE_COLUMNS = ["postImage", "postImg", "imageUrl", "image_url", "images", "image", "img"];

const pickImage = (row, columns) => {
  const value = columns.map((c) => row?.[c]).find((v) => v?.length);
  return Array.isArray(value) ? value[0] : value;
};

const Page = () => {
  const params = useParams();
  const profileId = params.userId;

  const [currentUserId, setCurrentUserId] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [followers, setFollowers] = useState([]); 
  const [following, setFollowing] = useState([]); 
  const [isOpen, setIsOpen] = useState(false);

  const getUserProfile = async () => {
    const { data } = await supabase
      .from("profile")
      .select("*, posts(*)")
      .eq("id", profileId)
      .single();
    console.log("profile data:", data);
    setUserProfile(data);
  };

  const getCurrentUser = async () => {
    const { data } = await supabase.auth.getUser();
    setCurrentUserId(data.user?.id ?? null);
  };

  const getFollows = async () => {
    const { data } = await supabase
      .from("follow")
      .select("followingUserId, followedUserId")
      .or(`followingUserId.eq.${profileId},followedUserId.eq.${profileId}`);

    const rows = data ?? [];
    setFollowers(rows.filter((f) => f.followedUserId === profileId));
    setFollowing(rows.filter((f) => f.followingUserId === profileId));
  };

  useEffect(() => {
    getCurrentUser();
    getUserProfile();
    getFollows();
  }, [profileId]);

  const isMe = currentUserId === profileId;

  const amIFollowing = followers.some((f) => f.followingUserId === currentUserId);

  const toggleFollow = async () => {
    if (!currentUserId) return;

    if (amIFollowing) {
      await supabase
        .from("follow")
        .delete()
        .eq("followingUserId", currentUserId)
        .eq("followedUserId", profileId);
    } else {
      // FOLLOW: add the row "me → them"
      await supabase.from("follow").insert({
        followingUserId: currentUserId,
        followedUserId: profileId,
      });
    }

    getFollows();
  };

  const posts = userProfile?.posts ?? [];
  const avatar = pickImage(userProfile, AVATAR_COLUMNS);
  const handleDialog = () => {
    setIsOpen((prev) => !prev);
  }


  const stats = [
    { label: "posts", value: posts.length },
    { label: "followers", value: followers.length },
    { label: "following", value: following.length },
  ];

  const grayButton =
    "rounded-lg bg-gray-100 px-5 py-1.5 text-sm font-semibold hover:bg-gray-200";
  const blueButton =
    "rounded-lg bg-[#0095``f6] px-7 py-1.5 text-sm font-semibold text-white hover:bg-[#1877f2]";

  return (
    <div className="min-h-screen bg-white text-black">
      <main className="mx-auto max-w-[935px] px-4 py-8">

        <header className="flex items-center gap-6 sm:gap-20">
          <div className="shrink-0 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[3px] sm:ml-10">
            <div className="rounded-full bg-white p-[3px]">
              {avatar ? (
                <img
                  src={avatar}
                  alt={userProfile?.username ?? "avatar"}
                  className="h-20 w-20 rounded-full object-cover sm:h-36 sm:w-36"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-200 text-3xl font-semibold uppercase text-gray-500 sm:h-36 sm:w-36 sm:text-5xl">
                  {userProfile?.username?.[0]}
                </div>
              )}
            </div>
          </div>

          <section className="min-w-0 flex-1">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <h1 className="truncate text-xl">{userProfile?.username}</h1>

              <div className="flex gap-2">
                {isMe ? (
                  <button className={grayButton} onClick={handleDialog}>Edit profile</button>
                ) : (
                  <>
                    <button
                      onClick={toggleFollow}
                      className={amIFollowing ? grayButton : blueButton}
                    >
                      {amIFollowing ? "Following" : "Follow"}
                    </button>
                    <button className={grayButton}>Message</button>
                  </>
                )}
              </div>
            </div>

            <ul className="mt-5 hidden gap-10 sm:flex">
              {stats.map((s) => (
                <li key={s.label}>
                  <span className="font-semibold">{s.value}</span> {s.label}
                </li>
              ))}
            </ul>

            <div className="mt-4 text-sm">
              <p className="font-semibold">{userProfile?.full_name}</p>
              <p className="whitespace-pre-line">{userProfile?.bio}</p>
            </div>
          </section>
        </header>

        <ul className="mt-6 grid grid-cols-3 border-t border-gray-200 py-3 text-center text-sm sm:hidden">
          {stats.map((s) => (
            <li key={s.label}>
              <div className="font-semibold">{s.value}</div>
              <div className="text-gray-500">{s.label}</div>
            </li>
          ))}
        </ul>

        <div className="flex justify-center border-t border-gray-200 sm:mt-10">
          <div className="-mt-px flex items-center gap-2 border-t border-black py-4 text-xs font-semibold uppercase tracking-widest">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18" />
            </svg>
            Posts
          </div>
        </div>

        {posts.length === 0 ? (
          <p className="py-16 text-center text-2xl font-bold">No posts yet</p>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {posts.map((post) => (
              <div
                key={post.id}
                className="aspect-square overflow-hidden bg-gray-100"
              >
                {pickImage(post, POST_IMAGE_COLUMNS) ? (
                  <img
                    src={pickImage(post, POST_IMAGE_COLUMNS)}
                    alt={post.caption ?? "post"}
                    className="h-full w-full object-cover transition hover:brightness-75"
                  />
                ) : (
                  <p className="p-3 text-sm text-gray-600">{post.caption}</p>
                )}
              </div>
            ))}
          </div>
        )}
       {
        userProfile && (  <EditProfileDialog isOpen={isOpen} handleDialog={handleDialog} username={userProfile?.username} bio={userProfile?.bio} currentUserId={currentUserId}/>
       )}
      </main>
    </div>
  );
};

export default Page;