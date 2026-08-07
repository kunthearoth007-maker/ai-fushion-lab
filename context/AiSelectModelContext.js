// context/AiSelectModelContext.js
import { createContext, useState, useEffect } from "react";

export const AiSelectModelContext = createContext();

export const AiSelectModelProvider = ({ children }) => {
  const [aiSelectModels, setAiSelectModels] = useState({
    'openai': { 
      enable: true, 
      modelId: 'gpt-3.5-turbo',
      name: 'OpenAI GPT-3.5'
    },
    'anthropic': { 
      enable: false, 
      modelId: 'claude-3-haiku-20240307',
      name: 'Anthropic Claude'
    },
    'google': { 
      enable: false, 
      modelId: 'gemini-pro',
      name: 'Google Gemini'
    }
  });
  
  const [messages, setMessages] = useState({});

  return (
    <AiSelectModelContext.Provider value={{
      aiSelectModels,
      setAiSelectModels,
      messages,
      setMessages
    }}>
      {children}
    </AiSelectModelContext.Provider>
  );
};