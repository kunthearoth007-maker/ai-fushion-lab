"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Bolt, Moon, Sun, User2, Zap } from "lucide-react";
import Link from "next/link";
import { v4 as uuidv4 } from 'uuid';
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
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/config/FirebaseConfig";
import moment from "moment";

export function AppSidebar() {
  const [resolvedTheme, setResolvedTheme] = useState("dark");
  const [mounted, setMounted] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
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

  const GetChatHistory = async () => {
    if (!user?.primaryEmailAddress?.emailAddress) {
      setChatHistory([]);
      return;
    }

    setIsLoading(true);
    try {
      const q = query(
        collection(db, "chatHistory"),
        where("userEmail", "==", user.primaryEmailAddress.emailAddress),
      );
      const querySnapshot = await getDocs(q);
      const history = [];
      querySnapshot.forEach((doc) => {
        history.push({ id: doc.id, ...doc.data() });
      });
      history.sort((a, b) => (b.lastUpdated || 0) - (a.lastUpdated || 0));
      setChatHistory(history);
    } catch (error) {
      console.error("Error fetching chat history:", error);
      setChatHistory([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      GetChatHistory();
    } else {
      setChatHistory([]);
    }
  }, [user]);

  if (!mounted) {
    return null;
  }

  const GetLastUserMessageFromChat = (chat) => {
    const allMessages = Object.values(chat.messages ?? {}).flat();
    const userMessages = allMessages.filter((msg) => msg.role === "user");

    const lastUserMsg =
      userMessages.length > 0
        ? userMessages[userMessages.length - 1].content
        : "Empty Chat";

    const lastUpdated = chat.lastUpdated || Date.now();
    const formattedDate = moment(lastUpdated).fromNow();

    return {
      chatId: chat.chatId,
      message: lastUserMsg,
      lastMsgDate: formattedDate,
    };
  };

  return (
    <Sidebar>
      <SidebarHeader>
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
            <Link href={`/?chatId=${uuidv4()}`}>
              <Button className="mt-7 w-full" size="lg">
                + New Chat
              </Button>
            </Link>
          ) : (
            <SignInButton mode="modal">
              <Button className="mt-7 w-full" size="lg">
                Sign In
              </Button>
            </SignInButton>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <div className="px-3 py-2">
            <h2 className="text-lg font-bold">Chats</h2>
            {!user && (
              <p className="text-sm text-muted-foreground">
                Sign in to use multiple AI
              </p>
            )}
            {isLoading ? (
              <p className="text-sm text-muted-foreground mt-2">
                Loading chats...
              </p>
            ) : chatHistory.length === 0 ? (
              <p className="text-sm text-muted-foreground mt-2">
                No chat history
              </p>
            ) : (
              chatHistory.map((chat, index) => (
                <Link href={"?chatId=" + chat.chatId} key={chat.id || index}>
                  <div className="mt-2">
                    <div className="hover:bg-gray-100 dark:hover:bg-gray-800 p-3 cursor-pointer rounded-md transition-colors">
                      <h2 className="text-xs text-muted-foreground">
                        {GetLastUserMessageFromChat(chat).lastMsgDate}
                      </h2>
                      <h2 className="text-sm line-clamp-1 font-medium">
                        {GetLastUserMessageFromChat(chat).message}
                      </h2>
                    </div>
                    <hr className="my-1" />
                  </div>
                </Link>
              ))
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
            <div className="flex items-center justify-between gap-2 rounded-md p-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <div className="flex items-center gap-2 min-w-0">
                <UserButton afterSignOutUrl="/" />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium line-clamp-1">
                    {user.fullName || "Account"}
                  </span>
                  <span className="text-xs text-muted-foreground line-clamp-1">
                    {user.primaryEmailAddress?.emailAddress}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}