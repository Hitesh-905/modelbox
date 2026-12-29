"use client";

import { useState } from "react";
import { Sparkles, Newspaper, Code, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const CHAT_TAB_MESSAGE = [
  {
    tabName: "Create",
    icon: <Sparkles className="h-4 w-4" />,
    messages: [
      "Write a short story about a robot discovering emotions",
      "Help me outline a sci-fi novel set on Mars",
      "Draft a professional email to a client",
    ],
  },
  {
    tabName: "Explore",
    icon: <Newspaper className="h-4 w-4" />,
    messages: [
      "Explain quantum computing in simple terms",
      "What are the latest trends in web development?",
    ],
  },
  {
    tabName: "Code",
    icon: <Code className="h-4 w-4" />,
    messages: [
      "Write a debounce function in JavaScript",
      "Explain React Server Components vs Client Components",
    ],
  },
  {
    tabName: "Learn",
    icon: <GraduationCap className="h-4 w-4" />,
    messages: [
      "Teach me the basics of PostgreSQL indexing",
      "How does OAuth 2.0 work step by step?",
    ],
  },
];

interface ChatWelcomeTabsProps {
  userName?: string | null;
  onMessageSelect: (message: string) => void;
}

const ChatWelcomeTabs = ({ userName, onMessageSelect }: ChatWelcomeTabsProps) => {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="flex flex-col items-center justify-center px-4 w-full">
      <div className="w-full max-w-3xl space-y-8">
        <h1 className="text-4xl font-semibold">
          How can I help you,{" "}
          {userName?.slice(0, userName.indexOf(" ")) || userName}?
        </h1>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 w-full">
          {CHAT_TAB_MESSAGE.map((tab, index) => (
            <Button
              key={tab.tabName}
              variant={activeTab === index ? "default" : "secondary"}
              onClick={() => setActiveTab(index)}
              className="w-[110px] justify-start"
            >
              {tab.icon}
              <span className="ml-2">{tab.tabName}</span>
            </Button>
          ))}
        </div>

        {/* Prompt Suggestions */}
        <div className="space-y-3 w-full min-h-[240px]">
          {CHAT_TAB_MESSAGE[activeTab].messages.map((message, index) => (
            <div key={index}>
              <button
                onClick={() => onMessageSelect(message)}
                className="w-full text-left text-sm text-muted-foreground hover:text-primary transition-colors py-2"
              >
                {message}
              </button>
              {index < CHAT_TAB_MESSAGE[activeTab].messages.length - 1 && (
                <Separator />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ChatWelcomeTabs;
