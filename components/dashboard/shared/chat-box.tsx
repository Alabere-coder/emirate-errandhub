"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { createBrowserClient } from "@supabase/ssr";
import { sendMessage, type MessageActionState } from "@/lib/actions/messages";

type ChatMessage = {
  id: string;
  message: string | null;
  sender_id: string;
  created_at: string;
};

type ChatBoxProps = {
  conversationId: string;
  currentUserId: string;
  initialMessages: ChatMessage[];
};

const initialState: MessageActionState = {};

function formatMessageTime(dateString: string) {
  return new Intl.DateTimeFormat("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export function ChatBox({
  conversationId,
  currentUserId,
  initialMessages,
}: ChatBoxProps) {
  const [state, formAction, isPending] = useActionState(
    sendMessage,
    initialState,
  );

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    if (!isPending) {
      isSubmittingRef.current = false;
    }
  }, [isPending]);

  useEffect(() => {
    if (state.success && messageInputRef.current) {
      messageInputRef.current.value = "";
    }
  }, [state.success]);

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;

          setMessages((currentMessages) => {
            if (
              currentMessages.some((message) => message.id === newMessage.id)
            ) {
              return currentMessages;
            }

            return [...currentMessages, newMessage];
          });
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages.length]);

  return (
    // <div className="flex h-[calc(100svh-8.5rem)] sm:h-[calc(100svh-10rem)] -ml-4 -mt-6 -mr-4 w-auto flex-col overflow-hidden scrollbar-none border border-border bg-card sm:rounded-lg">
    <div className="relative -ml-4 -mr-4 -mt-6 flex h-[calc(100svh-8.5rem)] min-h-0 w-auto flex-col overflow-hidden border border-border bg-card sm:h-[calc(100svh-10rem)] sm:rounded-lg">
      {/* Chat header */}
      <div className="flex shrink-0 items-center border-b border-border bg-emerald-950 px-4 py-3">
        <div className="min-w-0">
          <h2 className="font-semibold text-foreground">Messages</h2>

          <p className="text-sm text-muted-foreground">
            Chat with the other participant
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
        {messages.length === 0 ? (
          <div className="flex min-h-full items-center justify-center text-center">
            <div>
              <p className="font-medium text-foreground">No messages yet</p>

              <p className="text-sm text-muted-foreground">
                Start the conversation.
              </p>
            </div>
          </div>
        ) : (
          messages.map((item) => {
            const isMine = item.sender_id === currentUserId;

            return (
              <div
                key={item.id}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2 sm:max-w-[75%] ${
                    isMine
                      ? "rounded-br-sm bg-primary text-primary-foreground"
                      : "rounded-bl-sm bg-muted text-foreground"
                  }`}
                >
                  <p className="whitespace-pre-wrap wrap-break-word text-sm">
                    {item.message}
                  </p>

                  <p
                    className={`mt-1 text-[11px] ${
                      isMine
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    }`}
                  >
                    {formatMessageTime(item.created_at)}
                  </p>
                </div>
              </div>
            );
          })
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Error */}
      {state.error && (
        <div className="shrink-0 border-t border-border bg-destructive/5 px-4 py-2 text-sm text-destructive">
          {state.error}
        </div>
      )}

      {/* Message input */}
      <form
        action={formAction}
        onSubmit={(event) => {
          if (isSubmittingRef.current) {
            event.preventDefault();
            return;
          }

          isSubmittingRef.current = true;
        }}
        className="flex shrink-0 items-center gap-2 border-t border-border bg-emerald-950 p-3"
      >
        <input type="hidden" name="conversationId" value={conversationId} />

        <input
          ref={messageInputRef}
          name="message"
          type="text"
          placeholder="Type a message..."
          maxLength={5000}
          disabled={isPending}
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Send message"
        >
          <Send className="size-4" />
        </button>
      </form>
    </div>
  );
}
