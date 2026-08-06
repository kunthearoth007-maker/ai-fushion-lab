"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Bolt, Moon, Sun, User2, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";
import UsageCreateProgress from "./UsageCreateProgress";

export function AppSidebar() {
  const [resolvedTheme, setResolvedTheme] = useState("dark");
  const [mounted, setMounted] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    setMounted(true);
    const storedTheme =
      typeof window !== "undefined"
        ? window.localStorage.getItem("theme")
        : null;
    const initialTheme = storedTheme || "dark";
    setResolvedTheme(initialTheme);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle(
        "dark",
        initialTheme === "dark",
      );
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
    setResolvedTheme(nextTheme);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("theme", nextTheme);
    }
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
    }
  };

  // Prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  return (
    <Sidebar>
      <SidebarHeader />

      <div className="p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 px-4 py-3">
            <Image
              src="/logo.svg"
              alt="ANAJAK AI logo"
              width={40}
              height={40}
              priority
            />
            <h2 className="text-xl font-bold">ANAJAK AI</h2>
          </div>

          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {resolvedTheme === "dark" ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>
        </div>
        {user ? (
          <Button className="mt-7 w-full" size="lg">
            + New Chat
          </Button>
        ) : (
          <SignInButton>
            <Button className="mt-7 w-full" size="lg">
              Sign In
            </Button>
          </SignInButton>
        )}
      </div>

      <SidebarContent>
        <SidebarGroup>
          <div className="px-3 py-2">
            <h2 className="text-lg font-bold">Chats</h2>
            {!user && (
              <p className="text-sm text-muted-foreground">
                Sign in to use multiple AI
              </p>
            )}
          </div>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="mb-10 px-3">
          {!user ? (
            <SignInButton mode="modal">
              <Button className="w-full" size="lg">
                Sign In / Sign Up
              </Button>
            </SignInButton>
          ) : (
            <div>
              <UsageCreateProgress />
              <Button className="mb-3 w-full">
                <Zap />
                Upgrade Plan
              </Button>
              <Button className="flex w-full" variant="ghost">
                <User2 /> <h2>Setting</h2>
              </Button>
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
