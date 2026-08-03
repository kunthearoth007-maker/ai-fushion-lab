"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
} from "@/components/ui/sidebar";

export function AppSidebar() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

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

            <Button
                variant="ghost"
                size="icon"
                onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
            >
                {resolvedTheme === "dark" ? (
                <Sun className="h-5 w-5" />
                ) : (
                <Moon className="h-5 w-5" />
                )}
            </Button>
            </div>

            <Button className="mt-7 w-full" size="lg">
            + New Chat
            </Button>
        </div>

        <SidebarContent>
            <SidebarGroup>
            <div className="px-3 py-2">
                <h2 className="text-lg font-bold">Chats</h2>
                <p className="text-sm text-muted-foreground">
                Sign in to use multiple AI
                </p>
            </div>
            </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
            <div className="mb-10 px-3">
            <Button className="w-full" size="lg">
                Sign In / Sign Up
            </Button>
            </div>
        </SidebarFooter>
        </Sidebar>
    );
}