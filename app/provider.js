"use client";

import React, { useEffect, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./_components/AppSidebar";
import AppHeader from "./_components/AppHeader";
import { useUser } from "@clerk/nextjs";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/config/FirebaseConfig";
import { AiSelectModelContext } from "@/context/AiSelectModelContext";
import { DefaultModel } from "./shared/AiModelsShared";
import { UserDetailContext } from "@/context/UserDetailContext";

function Provider({ children, ...props }) {
  const [aiSelectModels, setAiSelectModels] = useState([]);
  const { user } = useUser();
  const [messages, setMessages] = useState({});
  const [userDetail, setUserDetail] = useState();
  useEffect(() => {
    if (user) {
      CreateNewUser();
    }
  }, [user]);

  useEffect(() => {
    if(aiSelectModels){
      
    }
  }, [aiSelectModels]);
  const updateAIModelSelectionPref = async () => {
    const docRef = doc(db, "users", user.primaryEmailAddress.emailAddress);
          await updateDoc(docRef, {
            selectedModelPref: aiSelectModels,
          });
  }
  const CreateNewUser = async () => {
    // if user exists
    const userRef = doc(
      db,
      "users",
      user?.primaryEmailAddress?.emailAddress || "default",
    );
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      console.log("user already exists");
      const userInfo = userSnap.data();
      setAiSelectModels(userInfo?.selectedModelPref ?? DefaultModel);
      setUserDetail(userInfo);
      return;
    } else {
      const userData = {
        name: user?.firstName + " " + user?.lastName,
        email: user?.primaryEmailAddress?.emailAddress,
        createAt: new Date(),
        remainingMsg: 5, // Only for free user
        plan: "free",
        credits: 1000, // Paid user
      };
      await setDoc(userRef, userData);
      console.log("user created");
      setUserDetail(userData);
    }

    //if not then insert
  };
  return (
    <UserDetailContext.Provider value={{ userDetail, setUserDetail }}>
      <AiSelectModelContext.Provider
        value={{ aiSelectModels, setAiSelectModels, messages, setMessages }}
      >
        <SidebarProvider>
          <AppSidebar />
          <div className="w-full">
            <AppHeader />
            {children}
          </div>
        </SidebarProvider>
      </AiSelectModelContext.Provider>
    </UserDetailContext.Provider>
  );
}

export default Provider;
