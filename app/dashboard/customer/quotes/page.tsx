import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  MessageSquareQuote,
  UserRound,
  XCircle,
} from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type CustomerQuotesPageProps = {
  searchParams: Promise<{
    status?: string;
  }>;
};

type QuoteRow = {
  id: string;
  request_id: string;
  worker_id: string;
  amount: number;
  currency: string;
  message: string | null;
  estimated_duration_minutes: number | null;
  status: string;
  created_at: string;
  service_requests:
    | {
        id: string;
        title: string;
        customer_id: string;
      }
    | {
        id: string;
        title: string;
        customer_id: string;
      }[]
    | null;
};

type PublicWorker = {
  worker_profile_id: string;
  id: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
};

type WorkerProfile = {
  id: string;
  user_id: string;
};

type WorkerUser = {
  id: string;
  first_name: string;
  last_name: string;
  avatar_url: string | null;
};

type QuoteWithWorker = QuoteRow & {
  requestTitle: string;
  workerName: string;
  workerAvatar: string | null;
};

const filters = [
  { label: "Pending", value: "pending" },
  { label: "Accepted", value: "accepted" },
  { label: "Rejected", value: "rejected" },
];

function formatCurrency(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-NG")}`;
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(new Date(value));
}

function formatDuration(minutes: number | null) {
  if (minutes === null) return "Not specified";

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours} hour${hours === 1 ? "" : "s"}${
    remainingMinutes ? ` ${remainingMinutes} minutes` : ""
  }`;
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: "Pending response",
    accepted: "Accepted",
    rejected: "Rejected",
  };

  return labels[status] ?? status.replaceAll("_", " ");
}

function getStatusClassName(status: string) {
  switch (status) {
    case "pending":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300";

    case "accepted":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300";

    case "rejected":
      return "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300";

    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

function getAvatarUrl(
  supabase: Awaited<ReturnType<typeof requireRole>>["supabase"],
  avatarUrl: string | null,
) {
  if (!avatarUrl) return null;

  if (avatarUrl.startsWith("http")) {
    return avatarUrl;
  }

  const { data } = supabase.storage.from("avatars").getPublicUrl(avatarUrl);

  return data.publicUrl;
}

function SummaryCard({
  title,
  value,

  icon: Icon,
}: {
  title: string;
  value: number;

  icon: typeof FileText;
}) {
  return (
    <Card className="rounded-2xl border-border/70 shadow-sm">
      <CardContent className="flex flex-col items-center justify-between gap-2">
        <p className=" text-xl sm:text-2xl text-center font-bold tracking-tight text-foreground">
          {value}
        </p>

        <p className="text-xs sm:text-sm text-center font-medium text-muted-foreground">
          {title}
        </p>
      </CardContent>
    </Card>
  );
}

export default async function CustomerQuotesPage({
  searchParams,
}: CustomerQuotesPageProps) {
  const { user, supabase } = await requireRole(["customer"]);
  const params = await searchParams;

  const activeFilter = filters.some((filter) => filter.value === params.status)
    ? params.status!
    : "pending";

  const { data, error } = await supabase
    .from("quotes")
    .select(
      `
    id,
    request_id,
    worker_id,
    amount,
    currency,
    message,
    estimated_duration_minutes,
    status,
    created_at,
    service_requests!inner (
      id,
      title,
      customer_id
    )
  `,
    )
    .eq("service_requests.customer_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Load customer quotes error:", error);
  }

  // Load worker profiles associated with the submitted quotes.
  const quotes = (data ?? []) as unknown as QuoteRow[];

  const workerIds = [
    ...new Set(quotes.map((quote) => quote.worker_id).filter(Boolean)),
  ];

  let workers: PublicWorker[] = [];

  if (workerIds.length > 0) {
    const { data: workerData, error: workersError } = await supabase
      .from("public_worker_profiles")
      .select("worker_profile_id, id, first_name, last_name, avatar_url")
      .in("worker_profile_id", workerIds);

    if (workersError) {
      console.error("Load public worker profiles error:", workersError);
    } else {
      workers = (workerData ?? []) as PublicWorker[];
    }
  }

  const workerMap = new Map(
    workers.map((worker) => [worker.worker_profile_id, worker]),
  );

  const quotesWithWorkers: QuoteWithWorker[] = quotes.map((quote) => {
    const request = Array.isArray(quote.service_requests)
      ? quote.service_requests[0]
      : quote.service_requests;

    const worker = workerMap.get(quote.worker_id);

    return {
      ...quote,
      requestTitle: request?.title ?? "Service request",
      workerName: worker
        ? `${worker.first_name ?? ""} ${worker.last_name ?? ""}`.trim() ||
          "Service provider"
        : "Service provider",
      workerAvatar: getAvatarUrl(supabase, worker?.avatar_url ?? null),
    };
  });

  const pendingCount = quotes.filter(
    (quote) => quote.status === "pending",
  ).length;

  const acceptedCount = quotes.filter(
    (quote) => quote.status === "accepted",
  ).length;

  const rejectedCount = quotes.filter(
    (quote) => quote.status === "rejected",
  ).length;

  const visibleQuotes = quotesWithWorkers.filter(
    (quote) => quote.status === activeFilter,
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7 pb-10">
      {/* Page heading */}
      <div className="flex items-center gap-2 text-lg font-medium text-primary">
        <MessageSquareQuote className="h-4 w-4" />
        Customer quotations
      </div>
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Quotes Received
            </h1>

            <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-6 text-muted-foreground">
              Review quotations submitted by service providers, compare their
              offers and respond to the ones that suit your needs.
            </p>
          </div>

          <Link
            href="/dashboard/customer/requests"
            className="inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            View my requests
          </Link>
        </div>
      </section>

      {/* Summary */}
      <section className="grid gap-4 grid-cols-3 md:grid-cols-3 xl:grid-cols-4">
        <SummaryCard
          value={quotes.length}
          title="Total quotes"
          icon={FileText}
        />

        <SummaryCard value={pendingCount} title="Awaiting res" icon={Clock3} />

        <SummaryCard
          value={acceptedCount}
          title="Accepted"
          icon={CheckCircle2}
        />

        <SummaryCard value={rejectedCount} title="Rejected" icon={XCircle} />
      </section>

      {/* Quote list */}
      <div className="overflow-hidden rounded-2xl border-border/70 shadow-sm">
        <CardHeader className=" border-border/70 py-5 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg">Your quotations</CardTitle>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                View the offers submitted for your service requests.
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2 pt-2">
            {filters.map((filter) => {
              const isActive = activeFilter === filter.value;

              return (
                <Link
                  key={filter.value}
                  href={
                    filter.value === "all"
                      ? "/dashboard/customer/quotes"
                      : `/dashboard/customer/quotes?status=${filter.value}`
                  }
                  className={`inline-flex h-7 sm:h-9 items-center rounded-lg px-3 sm:px-4 text-xs sm:text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {filter.label}
                </Link>
              );
            })}
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="pt-4 sm:pt-6">
          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-8 text-center dark:border-red-500/30 dark:bg-red-500/10">
              <XCircle className="mx-auto h-8 w-8 text-red-600 dark:text-red-400" />
              <h3 className="mt-3 font-semibold text-foreground">
                Unable to load quotations
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                Please refresh the page and try again.
              </p>
            </div>
          ) : visibleQuotes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <MessageSquareQuote className="h-7 w-7" />
              </div>

              <h3 className="mt-4 text-base font-semibold text-foreground">
                No {activeFilter} quotes
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                {activeFilter === "pending"
                  ? "When service providers submit quotations for your requests, they will appear here."
                  : `There are currently no ${activeFilter} quotations.`}
              </p>

              <Link
                href="/dashboard/customer/requests"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                View my requests
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleQuotes.map((quote) => {
                const initials = quote.workerName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part.charAt(0))
                  .join("")
                  .toUpperCase();

                return (
                  <article
                    key={quote.id}
                    className="overflow-hidden rounded-2xl border border-border/80 bg-card transition-colors hover:border-primary/40"
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="mt-2 flex items-center justify-between gap-3">
                            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                              Request
                            </p>
                            <Badge
                              variant="outline"
                              className={`w-fit shrink-0 rounded-full px-3 py-1 ${getStatusClassName(
                                quote.status,
                              )}`}
                            >
                              {getStatusLabel(quote.status)}
                            </Badge>
                          </div>

                          <h3 className="mt-1 wrap-break-word text-base font-semibold text-foreground sm:text-lg">
                            {quote.requestTitle}
                          </h3>

                          <div className="mt-3 flex items-center gap-3">
                            {quote.workerAvatar ? (
                              <img
                                src={quote.workerAvatar}
                                alt={quote.workerName}
                                className="h-10 w-10 rounded-full border border-border object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                {initials || <UserRound className="h-5 w-5" />}
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="text-xs text-muted-foreground">
                                Submitted by
                              </p>
                              <p className="truncate text-sm font-semibold text-foreground">
                                {quote.workerName}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 rounded-xl bg-muted/60 p-4 sm:grid-cols-2">
                        <div>
                          <p className="text-[11px] font-medium text-muted-foreground">
                            Quoted amount
                          </p>
                          <p className="mt-1 text-lg font-bold tracking-tight text-foreground">
                            {formatCurrency(quote.amount, quote.currency)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[11px] font-medium text-muted-foreground">
                            Estimated duration
                          </p>
                          <p className="mt-1 text-sm font-semibold text-foreground">
                            {formatDuration(quote.estimated_duration_minutes)}
                          </p>
                        </div>
                      </div>

                      {quote.message && (
                        <div className="mt-4">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                            Provider message
                          </p>
                          <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-muted-foreground">
                            {quote.message}
                          </p>
                        </div>
                      )}

                      <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <CalendarDays className="h-4 w-4" />
                          Submitted {formatDate(quote.created_at)}
                        </div>

                        <Link
                          href={`/dashboard/customer/requests/${quote.request_id}`}
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                        >
                          {quote.status === "pending"
                            ? "Review and respond"
                            : "View request"}
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </CardContent>
      </div>
    </div>
  );
}
