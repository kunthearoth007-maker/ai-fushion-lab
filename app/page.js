"use client";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import ChatInput from "./_components/ChatInput";

export default function Home() {
  const {setTheme} = useTheme();
  return (
    <div>
      <ChatInput/>
    </div>
  );
}
