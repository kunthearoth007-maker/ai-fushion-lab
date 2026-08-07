"use client";

import { Button } from "@/components/ui/button";
import { Mic, Paperclip, Send } from "lucide-react";
import React, { Suspense, useContext, useEffect, useState } from "react";
import AIMultiModels from "./AIMultiModels";
import { AiSelectModelContext } from "@/context/AiSelectModelContext";
import axios from "axios";
import { v4 as uuidv4 } from 'uuid';
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/config/FirebaseConfig";
import { useUser } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";

// Inner component that actually uses useSearchParams
function ChatInputInner() {
    const [userInput, setUserInput] = useState("");
    const { aiSelectModels, setAiSelectModels, messages, setMessages } = useContext(AiSelectModelContext);
    const { user } = useUser();
    const [chatId, setChatId] = useState();
    const params = useSearchParams();

    useEffect(() => {
        const chatIdParam = params.get("chatId");
        if (chatIdParam) {
            setChatId(chatIdParam);
            GetMeassages(chatIdParam);
        } else {
            setMessages({});
            setChatId(uuidv4());
        }
    }, [params]);

    const handleSend = async () => {
        if (!userInput.trim()) return;

        setMessages((prev) => {
            const updated = { ...prev };
            Object.keys(aiSelectModels).forEach((modelKey) => {
                if (aiSelectModels[modelKey].enable) {
                    updated[modelKey] = [
                        ...(updated[modelKey] ?? []),
                        { role: "user", content: userInput },
                    ];
                }
            });
            return updated;
        });

        const currentInput = userInput;
        setUserInput("");

        Object.entries(aiSelectModels).forEach(async ([parentModel, modelInfo]) => {
            if (!modelInfo.modelId || aiSelectModels[parentModel].enable == false) return;

            setMessages((prev) => ({
                ...prev,
                [parentModel]: [
                    ...(prev[parentModel] ?? []),
                    { role: "assistant", content: "Loading...", model: parentModel, loading: true },
                ],
            }));

            try {
                const result = await axios.post("/api/ai-multi-model", {
                    model: modelInfo.modelId,
                    msg: [{ role: "user", content: currentInput }],
                    parentModel,
                });

                const { aiResponse, model } = result.data;

                setMessages((prev) => {
                    const updated = [...(prev[parentModel] ?? [])];
                    const loadingIndex = updated.findIndex((m) => m.loading);

                    if (loadingIndex !== -1) {
                        updated[loadingIndex] = {
                            role: "assistant",
                            content: aiResponse,
                            model,
                            loading: false,
                        };
                    } else {
                        updated.push({
                            role: "assistant",
                            content: aiResponse,
                            model,
                            loading: false,
                        });
                    }

                    return { ...prev, [parentModel]: updated };
                });
            } catch (err) {
                console.error(err);
                setMessages((prev) => ({
                    ...prev,
                    [parentModel]: [
                        ...(prev[parentModel] ?? []),
                        { role: "assistant", content: "⚠️ Error fetching response." },
                    ],
                }));
            }
        });
    };

    useEffect(() => {
        if (messages && chatId) {
            SaveMessages();
        }
    }, [messages, chatId]);

    const SaveMessages = async () => {
        if (!chatId) return;

        const userEmail = user?.primaryEmailAddress?.emailAddress ?? null;

        const docRef = doc(db, 'chatHistory', chatId);
        await setDoc(docRef, {
            chatId: chatId,
            userEmail: userEmail,
            messages: messages
        }, { merge: true });
    };

    const GetMeassages = async (id) => {
        if (!id) return;
        console.log("INSIDE", id);
        const docRef = doc(db, "chatHistory", id);
        const docSnap = await getDoc(docRef);
        const docData = docSnap.data();
        if (docData) {
            setMessages(docData.messages);
        }
    };

    return (
        <div className="relative min-h-screen">
            <div>
                <AIMultiModels />
            </div>
            <div className="fixed bottom-0 left-0 w-full flex justify-center px-4 pb-4">
                <div className="w-full border rounded-xl shadow-md max-w-2xl p-4">
                    <input
                        type="text"
                        placeholder="Type your message..."
                        className="border-0 outline-none w-full"
                        value={userInput}
                        onChange={(event) => setUserInput(event.target.value)}
                    />
                    <div className="mt-3 flex justify-between items-center">
                        <Button variant="ghost" className="" size="icon">
                            <Paperclip className="w-5 h-5" />
                        </Button>
                        <div className="flex gap-5">
                            <Button variant="ghost" className="" size="icon">
                                <Mic className="w-5 h-5" />
                            </Button>
                            <Button className="" size="icon" onClick={handleSend}>
                                <Send className="w-5 h-5 " />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Exported wrapper with Suspense boundary
function ChatInput() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading chat...</div>}>
            <ChatInputInner />
        </Suspense>
    );
}

export default ChatInput;