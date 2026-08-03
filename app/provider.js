"use client";

import React, { useEffect } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./_components/AppSidebar";
import AppHeader from "./_components/AppHeader";
import { useUser } from "@clerk/nextjs";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/config/FirebaseConfig";

function Provider({ children, ...props }) {

    const {user} = useUser();
    useEffect(() => {
        if(user){
            CreateNewUser();
        }
        
    }, [user]);
    const CreateNewUser = async() => {
        // if user exists
        const userRef = doc(db, "users", user?.primaryEmailAddress?.emailAddress || "default");
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
            console.log("user already exists");
            return;
        }else{
            const userData = {
                name: user?.firstName + " " + user?.lastName,
                email: user?.primaryEmailAddress?.emailAddress,
                createAt: new Date(),
                remainingMsg:5, // Only for free user
                plan:"free",
                credits:1000 // Paid user
            }
            await setDoc(userRef, userData);
            console.log("user created");
        }

        //if not then insert
    }
    return (
        <NextThemesProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem
        disableTransitionOnChange
        {...props}
        >
        <SidebarProvider>
            <AppSidebar />
            <div className="w-full">
            <AppHeader />
            {children}
            </div>
        </SidebarProvider>
        </NextThemesProvider>
    );
}

export default Provider;
