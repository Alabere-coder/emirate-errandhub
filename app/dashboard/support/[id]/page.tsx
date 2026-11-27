import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  MessageSquareText,
  Headset,
  UserRound,
  ShieldCheck,
  CalendarDays,
  Tag,
  CheckCircle2,
  LockKeyhole,
  Sparkles,
} from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SupportReplyForm } from "./support-reply-form";

export const dynamic = "force-dynamic";

type SupportTicket = {
  id: string;
  user_id: string;
  category: string;
  subject: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
};

type SupportMessage = {
  id: string;
  ticket_id: string;
  sender_id: string;
  message: string;
  created_at: string;
};

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusStyles(status: string) {
  switch (status) {
    case "open":
      return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300";
    case "in_progress":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300";
    case "resolved":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300";
    case "closed":
      return "border-border bg-muted text-muted-foreground";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

export default async function SupportTicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { user } = await requireRole(["customer", "worker"]);
  const { id } = await params;

  const supabase = await createClient();

  const { data: ticket, error: ticketError } = await supabase
    .from("support_tickets")
    .select(
      "id, user_id, category, subject, description, status, created_at, updated_at",
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (ticketError) {
    console.error("Failed to load support ticket:", ticketError);
  }

  if (!ticket) notFound();

  const { data: messages, error: messagesError } = await supabase
    .from("support_ticket_messages")
    .select("id, ticket_id, sender_id, message, created_at")
    .eq("ticket_id", ticket.id)
    .order("created_at", { ascending: true });

  if (messagesError) {
    console.error("Failed to load support messages:", messagesError);
  }

  const supportTicket = ticket as SupportTicket;
  const ticketMessages = (messages ?? []) as SupportMessage[];

  const isClosed =
    supportTicket.status === "resolved" || supportTicket.status === "closed";

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 pb-10 sm:px-6">
      {/* Back navigation */}
      <Link
        href="/dashboard/support"
        className="group inline-flex items-center mt-4 gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card transition-colors group-hover:border-primary/30 group-hover:bg-primary/5">
          <ArrowLeft className="h-4 w-4" />
        </span>
        Back to Support Center
      </Link>

      {/* Ticket header */}
      <Card className="overflow-hidden border-border bg-card shadow-sm">
        <div className="relative overflow-hidden bg-card px-5 py-7 text-white sm:px-7 sm:py-8">
          <div className="relative">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-100">
                <Headset className="h-4 w-4" />
                Support Center
              </div>

              <Badge
                variant="outline"
                className={`border-white/20 bg-white/10 capitalize text-white ${supportTicket.status === "resolved" ? "border-emerald-300/30 bg-emerald-400/15 text-emerald-100" : ""}`}
              >
                {formatStatus(supportTicket.status)}
              </Badge>
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200/80">
              Support ticket
            </p>

            <h1 className="mt-2 max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
              {supportTicket.subject}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-emerald-100/80">
              Your support request and conversation with the Emirate ErrandHub
              team.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-5 text-xs text-emerald-100/80">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                Submitted {formatDate(supportTicket.created_at)}
              </span>

              <span className="inline-flex items-center gap-2 capitalize">
                <Tag className="h-4 w-4" />
                {supportTicket.category.replaceAll("_", " ")}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Original request */}
      <Card className="border-border bg-card shadow-sm">
        <CardHeader className="border-b border-border px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MessageSquareText className="h-5 w-5" />
            </div>

            <div>
              <CardTitle className="text-base">
                Original support request
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                The issue you submitted to our team
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          <div className="rounded-xl border border-border bg-muted/30 p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <UserRound className="h-4 w-4 text-primary" />
              <p className="text-sm font-semibold text-foreground">You</p>
            </div>

            <p className="whitespace-pre-wrap text-sm leading-7 text-foreground/90">
              {supportTicket.description}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Conversation */}
      <Card className="overflow-hidden border-border bg-card shadow-sm">
        <CardHeader className="border-b border-border px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MessageSquareText className="h-5 w-5" />
              </div>

              <div>
                <CardTitle className="text-base">Conversation</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  Messages between you and our support team
                </p>
              </div>
            </div>

            <Badge variant="secondary" className="shrink-0">
              {ticketMessages.length}{" "}
              {ticketMessages.length === 1 ? "message" : "messages"}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          {ticketMessages.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-muted/20 px-5 py-12 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <MessageSquareText className="h-7 w-7" />
              </div>

              <h3 className="font-semibold text-foreground">No replies yet</h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                Your support conversation will appear here. Our team can reply
                once they review your ticket.
              </p>

              <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                Waiting for a support response
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {ticketMessages.map((message) => {
                const isOwnMessage = message.sender_id === user.id;

                return (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${
                      isOwnMessage ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isOwnMessage
                          ? "bg-primary/10 text-primary"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      }`}
                    >
                      {isOwnMessage ? (
                        <UserRound className="h-4 w-4" />
                      ) : (
                        <ShieldCheck className="h-4 w-4" />
                      )}
                    </div>

                    <div
                      className={`min-w-0 max-w-[88%] space-y-2 sm:max-w-[80%] ${
                        isOwnMessage ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${
                          isOwnMessage ? "justify-end" : "justify-start"
                        }`}
                      >
                        <p className="text-sm font-semibold text-foreground">
                          {isOwnMessage ? "You" : "Support team"}
                        </p>

                        {!isOwnMessage && (
                          <Badge
                            variant="outline"
                            className="h-5 border-emerald-200 bg-emerald-50 px-1.5 text-[10px] text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                          >
                            <ShieldCheck className="mr-1 h-3 w-3" />
                            Official
                          </Badge>
                        )}
                      </div>

                      <div
                        className={`rounded-2xl border px-4 py-3 ${
                          isOwnMessage
                            ? "rounded-tr-sm border-primary/20 bg-primary/5"
                            : "rounded-tl-sm border-border bg-muted/50"
                        }`}
                      >
                        <p className="whitespace-pre-wrap text-sm leading-7 text-foreground">
                          {message.message}
                        </p>
                      </div>

                      <p
                        className={`text-[11px] text-muted-foreground ${
                          isOwnMessage ? "text-right" : "text-left"
                        }`}
                      >
                        {formatDate(message.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reply or closed state */}
      {isClosed ? (
        <Card className="overflow-hidden border-emerald-200 bg-emerald-50/70 shadow-sm dark:border-emerald-900 dark:bg-emerald-950/20">
          <CardContent className="flex items-start gap-4 p-5 sm:p-6">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
              {supportTicket.status === "resolved" ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <LockKeyhole className="h-5 w-5" />
              )}
            </div>

            <div>
              <h3 className="font-semibold text-emerald-900 dark:text-emerald-200">
                {supportTicket.status === "resolved"
                  ? "Your ticket has been resolved"
                  : "This ticket is closed"}
              </h3>

              <p className="mt-1 text-sm leading-6 text-emerald-800/80 dark:text-emerald-300/80">
                This conversation is no longer accepting replies. If you need
                further assistance, you can create a new support ticket.
              </p>

              <Link
                href="/dashboard/support"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition-colors hover:text-emerald-950 dark:text-emerald-300 dark:hover:text-emerald-200"
              >
                Return to Support Center
                <ArrowLeft className="h-4 w-4 rotate-180" />
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden border-border bg-card shadow-sm">
          <CardHeader className="border-b border-border px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>

              <div>
                <CardTitle className="text-base">Reply to support</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  Have more information? Send our team a message.
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-5 sm:p-6">
            <SupportReplyForm ticketId={supportTicket.id} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
