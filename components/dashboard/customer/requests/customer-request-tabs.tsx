"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  FileText,
  Images,
  MessageCircle,
  ClipboardList,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { markConversationRead } from "./mark-conversation-read";

type TabId = "overview" | "quotations" | "media" | "messages" | "details";

type CustomerRequestTabsProps = {
  overview: ReactNode;
  quotations: ReactNode;
  media: ReactNode;
  messages: ReactNode;
  details: ReactNode;
  conversationId: string | null;
  customerId: string;
  unreadMessageCount: number;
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
  conversationId,
  customerId,
  unreadMessageCount,
}: CustomerRequestTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [unreadCount, setUnreadCount] = useState(unreadMessageCount);
  const [isMarkingRead, setIsMarkingRead] = useState(false);

  const markingReadRef = useRef(false);
  const activeTabRef = useRef<TabId>("overview");

  const content: Record<TabId, ReactNode> = {
    overview,
    quotations,
    media,
    messages,
    details,
  };

  async function markRead() {
    if (!conversationId || markingReadRef.current) {
      return false;
    }

    markingReadRef.current = true;
    setIsMarkingRead(true);

    try {
      const result = await markConversationRead(conversationId);

      if (result.success) {
        setUnreadCount(0);
        return true;
      }

      return false;
    } catch (error) {
      console.error("Unable to mark conversation as read:", error);
      return false;
    } finally {
      markingReadRef.current = false;
      setIsMarkingRead(false);
    }
  }

  async function handleTabClick(tabId: TabId) {
    activeTabRef.current = tabId;
    setActiveTab(tabId);

    if (tabId === "messages" && unreadCount > 0) {
      await markRead();
    }
  }

  useEffect(() => {
    if (!conversationId) return;

    const supabase = createClient();

    const channel = supabase
      .channel(`customer-messages-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMessage = payload.new as {
            id: string;
            conversation_id: string;
            sender_id: string;
            created_at: string;
          };

          // Ignore messages sent by the customer.
          if (newMessage.sender_id === customerId) return;

          if (activeTabRef.current === "messages") {
            // The customer is viewing Messages.
            // Update the read timestamp without showing a badge.
            void markConversationRead(conversationId)
              .then((result) => {
                if (result.success) {
                  setUnreadCount(0);
                }
              })
              .catch((error) => {
                console.error("Realtime mark-read error:", error);
              });
          } else {
            // The customer is viewing another tab.
            setUnreadCount((count) => count + 1);
          }
        },
      )
      .subscribe((status, error) => {
        if (error) {
          console.error("Messages Realtime subscription error:", error);
        }

        if (status === "CHANNEL_ERROR") {
          console.error("Unable to subscribe to message updates.");
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [conversationId, customerId]);

  return (
    <div className="min-w-0 pb-14">
      <main className="mx-auto w-full max-w-6xl ">{content[activeTab]}</main>

      <nav
        aria-label="Request details navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 shadow-[0_-8px_30px_-18px_rgba(0,0,0,0.25)] backdrop-blur-xl supports-backdrop-filter:bg-background/85"
      >
        <div className="mx-auto flex w-full max-w-3xl items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            const hasUnread = id === "messages" && unreadCount > 0;

            return (
              <button
                key={id}
                type="button"
                onClick={() => void handleTabClick(id)}
                aria-current={isActive ? "page" : undefined}
                aria-label={
                  hasUnread ? `${label}, ${unreadCount} unread messages` : label
                }
                className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-3 text-[11px] font-medium transition-colors sm:gap-1.5 sm:py-3.5 sm:text-xs ${
                  isActive
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isActive && (
                  <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                )}

                <span className="relative">
                  <Icon
                    className={`h-5 w-5 shrink-0 transition-transform sm:h-5.25 sm:w-5.25 ${
                      isActive ? "scale-110" : ""
                    }`}
                    strokeWidth={isActive ? 2.4 : 1.8}
                  />

                  {hasUnread && (
                    <span className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-background">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </span>

                <span className="truncate">{label}</span>

                {id === "messages" && isMarkingRead && (
                  <span className="sr-only">Marking messages as read</span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

// "use client";

// import { useRef, useState, type ReactNode } from "react";
// import {
//   LayoutDashboard,
//   FileText,
//   Images,
//   MessageCircle,
//   ClipboardList,
// } from "lucide-react";
// import { markConversationRead } from "./mark-conversation-read";

// type TabId = "overview" | "quotations" | "media" | "messages" | "details";

// type CustomerRequestTabsProps = {
//   overview: ReactNode;
//   quotations: ReactNode;
//   media: ReactNode;
//   messages: ReactNode;
//   details: ReactNode;
//   conversationId: string | null;
//   unreadMessageCount: number;
// };

// const tabs: {
//   id: TabId;
//   label: string;
//   icon: typeof LayoutDashboard;
// }[] = [
//   { id: "overview", label: "Overview", icon: LayoutDashboard },
//   { id: "quotations", label: "Quotes", icon: FileText },
//   { id: "media", label: "Media", icon: Images },
//   { id: "messages", label: "Messages", icon: MessageCircle },
//   { id: "details", label: "Details", icon: ClipboardList },
// ];

// export function CustomerRequestTabs({
//   overview,
//   quotations,
//   media,
//   messages,
//   details,
//   conversationId,
//   unreadMessageCount,
// }: CustomerRequestTabsProps) {
//   const [activeTab, setActiveTab] = useState<TabId>("overview");
//   const [unreadCount, setUnreadCount] = useState(unreadMessageCount);
//   const [isMarkingRead, setIsMarkingRead] = useState(false);

//   const markingReadRef = useRef(false);

//   const content: Record<TabId, ReactNode> = {
//     overview,
//     quotations,
//     media,
//     messages,
//     details,
//   };

//   async function handleTabClick(tabId: TabId) {
//     setActiveTab(tabId);

//     if (
//       tabId !== "messages" ||
//       !conversationId ||
//       unreadCount === 0 ||
//       markingReadRef.current
//     ) {
//       return;
//     }

//     markingReadRef.current = true;
//     setIsMarkingRead(true);

//     try {
//       const result = await markConversationRead(conversationId);

//       if (result.success) {
//         setUnreadCount(0);
//       }
//     } catch (error) {
//       console.error("Unable to mark conversation as read:", error);
//     } finally {
//       markingReadRef.current = false;
//       setIsMarkingRead(false);
//     }
//   }

//   return (
//     <div className="min-w-0 pb-28">
//       <main className="mx-auto w-full max-w-6xl">{content[activeTab]}</main>

//       <nav
//         aria-label="Request details navigation"
//         className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 shadow-[0_-8px_30px_-18px_rgba(0,0,0,0.25)] backdrop-blur-xl supports-backdrop-filter:bg-background/85"
//       >
//         <div className="mx-auto flex w-full max-w-3xl items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
//           {tabs.map(({ id, label, icon: Icon }) => {
//             const isActive = activeTab === id;
//             const hasUnread = id === "messages" && unreadCount > 0;

//             return (
//               <button
//                 key={id}
//                 type="button"
//                 onClick={() => handleTabClick(id)}
//                 aria-current={isActive ? "page" : undefined}
//                 aria-label={
//                   hasUnread ? `${label}, ${unreadCount} unread messages` : label
//                 }
//                 className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-3 text-[11px] font-medium transition-colors sm:gap-1.5 sm:py-3.5 sm:text-xs ${
//                   isActive
//                     ? "text-emerald-700 dark:text-emerald-400"
//                     : "text-muted-foreground hover:text-foreground"
//                 }`}
//               >
//                 {isActive && (
//                   <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
//                 )}

//                 <span className="relative">
//                   <Icon
//                     className={`h-5 w-5 shrink-0 transition-transform sm:h-5.25 sm:w-5.25 ${
//                       isActive ? "scale-110" : ""
//                     }`}
//                     strokeWidth={isActive ? 2.4 : 1.8}
//                   />

//                   {hasUnread && (
//                     <span className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-background">
//                       {unreadCount > 99 ? "99+" : unreadCount}
//                     </span>
//                   )}
//                 </span>

//                 <span className="truncate">
//                   {label}
//                   {id === "messages" && isMarkingRead && (
//                     <span className="sr-only"> Marking messages as read</span>
//                   )}
//                 </span>
//               </button>
//             );
//           })}
//         </div>
//       </nav>
//     </div>
//   );
// }
