import Link from "next/link";

import { MessageSquare, Clock, Headset, ArrowUpRight } from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";

import { SupportTicketDialog } from "./support-ticket-dialog";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

type SupportTicket = {
  id: string;
  category: string;
  subject: string;
  status: string;
  created_at: string;
  updated_at: string;
};

function formatStatus(status: string) {
  return status.replaceAll("_", " ");
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString();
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

export default async function SupportPage() {
  const { user } = await requireRole(["customer", "worker"]);
  const supabase = await createClient();

  const { data: tickets, error } = await supabase
    .from("support_tickets")
    .select("id, category, subject, status, created_at, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Unable to load support tickets:", error);
  }

  const supportTickets = (tickets ?? []) as SupportTicket[];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:p-6">
      {/* Page heading */}
      <Card className="overflow-hidden border-border bg-card shadow-sm">
        <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
              <Headset className="h-4 w-4" />
              Help and assistance
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Support Center
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Contact our support team, get help with your account or services,
              and keep track of your support requests.
            </p>
          </div>

          <SupportTicketDialog />
        </CardContent>
      </Card>

      {/* Support ticket history */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Your support requests
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            View your requests and continue conversations with our team.
          </p>
        </div>

        {supportTickets.length === 0 ? (
          <Card className="border-border bg-card shadow-sm">
            <CardContent className="flex flex-col items-center px-5 py-14 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <MessageSquare className="h-7 w-7" />
              </div>

              <h3 className="font-semibold text-foreground">
                No support tickets yet
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                You haven&apos;t submitted any support requests. If you need
                assistance, create a support ticket to contact our team.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {supportTickets.map((ticket) => (
              <Link
                key={ticket.id}
                href={`/dashboard/support/${ticket.id}`}
                className="group block rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:border-primary/40 hover:bg-muted/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex items-start gap-2">
                      <h3 className="font-semibold text-foreground transition-colors group-hover:text-primary">
                        {ticket.subject}
                      </h3>

                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary group-hover:opacity-100" />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <p className="text-sm capitalize text-muted-foreground">
                        {ticket.category.replaceAll("_", " ")}
                      </p>

                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        Created {formatDate(ticket.created_at)}
                      </p>
                    </div>
                  </div>

                  <Badge
                    variant="outline"
                    className={`w-fit shrink-0 capitalize ${getStatusStyles(ticket.status)}`}
                  >
                    {formatStatus(ticket.status)}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
