"use client";

import { useState, type ReactNode } from "react";
import {
  ClipboardList,
  Images,
  MessageCircle,
  BriefcaseBusiness,
} from "lucide-react";

type TabId = "overview" | "media" | "messages" | "details";

type WorkerJobTabsProps = {
  overview: ReactNode;
  media: ReactNode;
  messages: ReactNode;
  details: ReactNode;
};

const tabs: {
  id: TabId;
  label: string;
  icon: typeof ClipboardList;
}[] = [
  { id: "overview", label: "Overview", icon: ClipboardList },
  { id: "media", label: "Media", icon: Images },
  { id: "messages", label: "Messages", icon: MessageCircle },
  { id: "details", label: "Details", icon: BriefcaseBusiness },
];

export function WorkerJobTabs({
  overview,
  media,
  messages,
  details,
}: WorkerJobTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const content: Record<TabId, ReactNode> = {
    overview,
    media,
    messages,
    details,
  };

  return (
    <>
      <div className="min-w-0 pb-12">{content[activeTab]}</div>

      <nav
        aria-label="Job detail navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 shadow-[0_-8px_24px_-16px_rgba(0,0,0,0.25)] backdrop-blur-xl"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-4 px-2 pb-[env(safe-area-inset-bottom)]">
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={isActive ? "page" : undefined}
                aria-pressed={isActive}
                className={`relative flex min-h-16 flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isActive && (
                  <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-primary" />
                )}

                <Icon
                  className={`h-5 w-5 transition-transform ${
                    isActive ? "scale-110" : ""
                  }`}
                  strokeWidth={isActive ? 2.4 : 1.8}
                />

                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
