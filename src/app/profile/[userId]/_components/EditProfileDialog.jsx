"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabaseClient } from "@/lib/supabase";
import { Input } from "@base-ui/react";
import { useState } from "react";

export const EditProfileDialog = ({ isOpen, handleDialog, username, bio,currentUserId }) => {
    const supabase = supabaseClient();
    const [userInfo, setUserInfo] = useState({
        username: username,
        bio: bio,
    });
    const handleUserInfo = (e) => {
    if(e.target.name === "username"){
        setUserInfo({...userInfo, username: e.target.value});
    }else{
        setUserInfo({...userInfo, bio: e.target.value});
    }
    };
    const updateUserProfile = async () => {
      const response = await supabase.from('profile').update({
            username: userInfo.username,
            bio: userInfo.bio,
        }).eq('id', currentUserId)
        if(response.error){
            toast.add({
                type: "error",
                description: "Failed try again",
            });
        }else{
            handleDialog();
                        toast.add({
                type: "succes",
                description: "Edit profile",
            });
        }
    };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you absolutely sure?</DialogTitle>
          <Input value={userInfo.username} onChange={(e) => handleUserInfo(e)} name="username"/>
          <Input value={userInfo.bio} onChange={(e) => handleUserInfo(e)} name="bio"/>
        </DialogHeader>
        <DialogFooter>
          <Button  onClick={handleDialog}>
            Cancel
          </Button>
          <Button onClick={updateUserProfile}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};