"use client";

import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  FileText,
  Images,
  MessageCircle,
  ClipboardList,
} from "lucide-react";

type TabId = "overview" | "quotations" | "media" | "messages" | "details";

type CustomerRequestTabsProps = {
  overview: ReactNode;
  quotations: ReactNode;
  media: ReactNode;
  messages: ReactNode;
  details: ReactNode;
};

const tabs: {
  id: TabId;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "quotations", label: "Quotes", icon: FileText },
  { id: "media", label: "Media", icon: Images },
  { id: "messages", label: "Messages", icon: MessageCircle },
  { id: "details", label: "Details", icon: ClipboardList },
];

export function CustomerRequestTabs({
  overview,
  quotations,
  media,
  messages,
  details,
}: CustomerRequestTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const content: Record<TabId, ReactNode> = {
    overview,
    quotations,
    media,
    messages,
    details,
  };

  return (
    <div className="min-w-0 pb-16">
      <main className="mx-auto w-full max-w-6xl">{content[activeTab]}</main>

      <nav
        aria-label="Request details navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 shadow-[0_-8px_30px_-18px_rgba(0,0,0,0.25)] backdrop-blur-xl supports-backdrop-filter:bg-background/85"
      >
        <div className="mx-auto flex w-full max-w-3xl items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={isActive ? "page" : undefined}
                aria-label={label}
                className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-3 text-[11px] font-medium transition-colors sm:gap-1.5 sm:py-3.5 sm:text-xs ${
                  isActive
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isActive && (
                  <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                )}

                <Icon
                  className={`h-5 w-5 shrink-0 transition-transform sm:h-5.2 sm:w-5.2 ${
                    isActive ? "scale-110" : ""
                  }`}
                  strokeWidth={isActive ? 2.4 : 1.8}
                />

                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
