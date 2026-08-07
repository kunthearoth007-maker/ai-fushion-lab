"use client";

import React, { useContext, useState } from "react";
import Image from "next/image";
import { Loader, Lock, MessageSquare } from "lucide-react";

import AiModelList from "../shared/AiModelList";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { AiSelectModelContext } from "@/context/AiSelectModelContext";
import { useUser } from "@clerk/nextjs";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/config/FirebaseConfig";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

function AIMultiModels() {
  const { user } = useUser();

  const [aiModelList, setAiModelList] = useState(AiModelList);
  const { aiSelectModels, setAiSelectModels, messages, setMessages } =
    useContext(AiSelectModelContext);

  const onToggleChange = (model, value) => {
    setAiModelList((prev) =>
      prev.map((m) => (m.model === model ? { ...m, enable: value } : m)),
    );

    setAiSelectModels((prev) => ({
      ...prev,
      [model]: {
        ...prev[model],
        enable: value,
      },
    }));
  };
  console.log(aiSelectModels);

  const onSelectValue = async (parentModel, value) => {
    const updatedModels = {
      ...aiSelectModels,
      [parentModel]: {
        ...aiSelectModels[parentModel], // ← add this line
        modelId: value,
      },
    };

    setAiSelectModels(updatedModels);

    // Update Firebase
    try {
      if (!user?.primaryEmailAddress?.emailAddress) {
        console.warn("No user email found, skipping Firestore update");
        return;
      }
      // Update Firestore
      const docRef = doc(db, "users", user.primaryEmailAddress.emailAddress);
      await updateDoc(docRef, {
        selectedModelPref: updatedModels,
      });
      console.log("Firestore updated:", updatedModels);
    } catch (err) {
      console.error("Firestore update failed:", err);
    }
  };

  return (
    <div className="flex flex-1 h-[75vh] border-b">
      {aiModelList.map((model, index) => (
        <div
          key={model.model}
          className={`flex flex-col h-full overflow-auto border-r transition-all duration-300 ${
            model.enable ? "flex-1 min-w-[400px]" : "w-[100px] flex-none"
          }`}
        >
          <div className="flex h-[70px] w-full items-center justify-between border-b p-4">
            <div className="flex items-center gap-2">
              <Image
                src={model.icon}
                alt={model.model}
                width={24}
                height={24}
              />

              {model.enable && (
                <Select
                  value={aiSelectModels[model.model]?.modelId || ""}
                  onValueChange={(value) => onSelectValue(model.model, value)}
                  disabled={model.premium}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue
                      placeholder={aiSelectModels[model.model]?.modelId}
                    />
                  </SelectTrigger>

                  <SelectContent className="mt-25">
                    <SelectGroup className="p-3">
                      <SelectLabel className="text-sm text-gray-400">
                        Free
                      </SelectLabel>
                      {model.subModel.map(
                        (subModel, i) =>
                          subModel.premium == false && (
                            <SelectItem key={i} value={subModel.id}>
                              {subModel.name}
                            </SelectItem>
                          ),
                      )}
                    </SelectGroup>
                    <SelectGroup className="p-3">
                      <SelectLabel className="text-sm text-gray-400">
                        Premium
                      </SelectLabel>
                      {model.subModel.map(
                        (subModel, i) =>
                          subModel.premium == true && (
                            <SelectItem
                              key={i}
                              value={subModel.id}
                              disabled={subModel.premium}
                            >
                              {subModel.name}
                              {subModel.premium && <Lock className="h-4 w-4" />}
                            </SelectItem>
                          ),
                      )}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="flex items-center gap-2">
              {model.enable ? (
                <Switch
                  checked={model.enable}
                  onCheckedChange={(checked) =>
                    onToggleChange(model.model, checked)
                  }
                />
              ) : (
                <MessageSquare
                  className="cursor-pointer"
                  onClick={() => onToggleChange(model.model, true)}
                />
              )}
            </div>
          </div>
          {model.premium && model.enable && (
            <div className="flex items-center justify-center h-full">
              <Button>
                <Lock />
                Upgrade To Unlock
              </Button>
            </div>
          )}
          {model.enable && (
            <div className="flex-1 p-4">
              <div className="flex-1 p-4 space-y-2">
                {messages[model.model]?.map((m, i) => (
                  <div
                    key={i}
                    className={`p-2 rounded-md ${
                      m.role === "user"
                        ? "bg-blue-100 text-blue-900"
                        : "bg-gray-100 text-gray-900"
                    }`}
                  >
                    {m.role === "assistant" && (
                      <span className="text-sm text-gray-300">
                        {m.model ?? model.model}
                      </span>
                    )}
                    <div className="flex gap-3 items-center">
                      {m.content == "loading" && (
                        <>
                          <Loader className="animate-spin" />
                          <span>Thinking...</span>
                        </>
                      )}
                    </div>
                    {m.content !== "loading" && (
                      <Markdown remarkPlugins={[remarkGfm]}>
                        {m.content}
                      </Markdown>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default AIMultiModels;
