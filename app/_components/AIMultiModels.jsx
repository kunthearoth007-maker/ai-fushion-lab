"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Lock, MessageSquare } from "lucide-react";

import AiModelList from "../shared/AiModelList";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

function AIMultiModels() {
  const [aiModelList, setAiModelList] = useState(AiModelList);

  const onToggleChange = (model, value) => {
    setAiModelList((prev) =>
      prev.map((m) =>
        m.model === model ? { ...m, enable: value } : m
      )
    );
  };

  return (
    <div className="flex flex-1 h-[75vh] border-b">
      {aiModelList.map((model) => (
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
                <Select defaultValue={model.subModel[0].name}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    {model.subModel.map((subModel) => (
                      <SelectItem
                        key={subModel.name}
                        value={subModel.name}
                      >
                        {subModel.name}
                      </SelectItem>
                    ))}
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
            <div className='flex items-center justify-center h-full'>
              <Button><Lock/>Upgrade To Unlock</Button>
            </div>
          )}
        </div>
      ))}
      <div>
      </div>
    </div>
  );
}

export default AIMultiModels;