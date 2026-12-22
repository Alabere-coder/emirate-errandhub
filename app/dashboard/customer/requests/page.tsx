import Link from "next/link";

import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Plus,
  Wrench,
  ClipboardList,
  FileText,
  CheckCircle2,
} from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type RequestStatus = "pending" | "quoted" | "cancelled" | "rejected";

const statusConfig: Record<
  RequestStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className:
      "border border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
  },
  quoted: {
    label: "Quotation received",
    className:
      "border border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300",
  },
  cancelled: {
    label: "Cancelled",
    className: "border border-border bg-muted text-muted-foreground",
  },
  rejected: {
    label: "Rejected",
    className:
      "border border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300",
  },
};

function formatDate(value: string | null) {
  if (!value) return "Not specified";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(date);
}

function formatTime(value: string | null) {
  if (!value) return "Not specified";

  const [hours, minutes] = value.split(":").map(Number);

  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return value;
  }

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return new Intl.DateTimeFormat("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function formatBudget(budget: number | null, currency: string) {
  if (budget === null) return "Budget not specified";

  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(budget);
  } catch {
    return `${currency} ${budget.toLocaleString("en-NG")}`;
  }
}

function getStatusConfig(status: string) {
  return (
    statusConfig[status as RequestStatus] ?? {
      label: status ? status.replaceAll("_", " ") : "Unknown",
      className: "border border-border bg-muted text-muted-foreground",
    }
  );
}

function formatCreatedDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "recently";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(date);
}

export default async function CustomerRequestsPage() {
  const { user } = await requireRole(["customer"]);
  const supabase = await createClient();

  // Load the customer's existing jobs so requests that have
  // already progressed into jobs are not displayed here.
  const [jobsResult, requestsResult] = await Promise.all([
    supabase.from("jobs").select("request_id").eq("customer_id", user.id),

    supabase
      .from("service_requests")
      .select(
        `
          id,
          category_id,
          service_id,
          title,
          description,
          budget,
          currency,
          preferred_date,
          preferred_time,
          is_urgent,
          address,
          city,
          state,
          status,
          created_at,
          updated_at,
          service_categories (
            id,
            name
          ),
          services (
            id,
            name
          )
        `,
      )
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  if (jobsResult.error || requestsResult.error) {
    console.error("Load customer requests error:", {
      jobsError: jobsResult.error,
      requestsError: requestsResult.error,
    });

    return (
      <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            CUSTOMER DASHBOARD
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            My Requests
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage your service requests before they become jobs.
          </p>
        </div>

        <Card className="rounded-2xl border-red-200 shadow-sm dark:border-red-900/60">
          <CardContent className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/40">
              <AlertCircle className="h-7 w-7 text-red-600 dark:text-red-400" />
            </div>

            <h2 className="mt-5 text-lg font-bold text-foreground">
              Unable to load your requests
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Something went wrong while loading your requests. Please try
              again.
            </p>

            <Link
              href="/dashboard/customer/requests"
              className="mt-6 inline-flex min-h-10 items-center justify-center rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Try again
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const jobRequestIds = new Set(
    (jobsResult.data ?? [])
      .map((job) => job.request_id)
      .filter((id): id is string => Boolean(id)),
  );

  // Only requests that have not progressed into jobs belong here.
  const requestList = (requestsResult.data ?? []).filter(
    (request) =>
      !jobRequestIds.has(request.id) &&
      ["pending", "quoted", "cancelled", "rejected"].includes(request.status),
  );

  const pendingRequests = requestList.filter(
    (request) => request.status === "pending",
  );

  const quotedRequests = requestList.filter(
    (request) => request.status === "quoted",
  );

  const closedRequests = requestList.filter((request) =>
    ["cancelled", "rejected"].includes(request.status),
  );

  const summary = [
    {
      label: "Total requests",
      value: requestList.length,
      description: "Requests not yet converted into jobs",
      icon: ClipboardList,
      iconClass: "bg-muted text-foreground",
    },
    {
      label: "Pending",
      value: pendingRequests.length,
      description: "Waiting for worker responses",
      icon: Clock3,
      iconClass:
        "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
    },
    {
      label: "Quoted",
      value: quotedRequests.length,
      description: "Waiting for your decision",
      icon: FileText,
      iconClass:
        "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",
    },
    {
      label: "Closed",
      value: closedRequests.length,
      description: "Rejected or cancelled requests",
      icon: CheckCircle2,
      iconClass: "bg-muted text-muted-foreground",
    },
  ];

  function renderRequests(
    items: typeof requestList,
    emptyTitle: string,
    emptyDescription: string,
  ) {
    if (items.length === 0) {
      return (
        <Card className="rounded-2xl border-dashed border-border shadow-sm">
          <CardContent className="flex flex-col items-center px-5 py-14 text-center sm:py-16">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <ClipboardList className="h-7 w-7" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-foreground">
              {emptyTitle}
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {emptyDescription}
            </p>

            <Link
              href="/dashboard/customer/requests/new"
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" />
              Create a request
            </Link>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-4">
        {items.map((request) => {
          const status = getStatusConfig(request.status);

          const category = Array.isArray(request.service_categories)
            ? request.service_categories[0]
            : request.service_categories;

          const service = Array.isArray(request.services)
            ? request.services[0]
            : request.services;

          const location = [request.city, request.state]
            .filter(Boolean)
            .join(", ");

          return (
            <Card
              key={request.id}
              className="group overflow-hidden rounded-2xl border-border shadow-sm transition duration-200 hover:border-emerald-200 hover:shadow-md dark:hover:border-emerald-900/70"
            >
              <CardContent className="p-5 sm:p-6">
                {/* Request title and status */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 gap-3 sm:gap-4">
                    <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground sm:flex">
                      <Wrench className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-foreground sm:text-lg">
                          {request.title}
                        </h3>

                        {request.is_urgent && (
                          <Badge
                            variant="destructive"
                            className="gap-1 rounded-full px-2.5"
                          >
                            <AlertCircle className="h-3 w-3" />
                            Urgent
                          </Badge>
                        )}
                      </div>

                      <p className="mt-1.5 text-sm text-muted-foreground">
                        {category?.name ?? "Service category"}

                        {service?.name && (
                          <>
                            <span className="mx-2 text-muted-foreground/50">
                              /
                            </span>

                            <span className="font-medium text-foreground">
                              {service.name}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <Badge
                    className={`w-fit rounded-full px-3 py-1 font-semibold ${status.className}`}
                  >
                    {status.label}
                  </Badge>
                </div>

                {/* Description */}
                <p className="mt-5 line-clamp-2 text-sm leading-6 text-muted-foreground">
                  {request.description || "No description provided."}
                </p>

                {/* Request information */}
                <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                      <CalendarDays className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        Preferred date
                      </p>

                      <p className="mt-1 wrap-break-word text-sm font-semibold text-foreground">
                        {formatDate(request.preferred_date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300">
                      <Clock3 className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        Preferred time
                      </p>

                      <p className="mt-1 wrap-break-word text-sm font-semibold text-foreground">
                        {formatTime(request.preferred_time)}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <ClipboardList className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        Budget
                      </p>

                      <p className="mt-1 wrap-break-word text-sm font-semibold text-foreground">
                        {formatBudget(request.budget, request.currency)}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                      <MapPin className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        Location
                      </p>

                      <p
                        className="mt-1 wrap-break-word text-sm font-semibold text-foreground"
                        title={request.address || location || "Not specified"}
                      >
                        {location || request.address || "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-muted-foreground">
                    Submitted {formatCreatedDate(request.created_at)}
                  </p>

                  <Link
                    href={`/dashboard/customer/requests/${request.id}`}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 sm:w-auto"
                  >
                    View request
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 sm:px-6 lg:px-8">
      {/* Page header */}

      <section className="relative overflow-hidden rounded-3xl bg-emerald-950 px-4 py-4 text-white shadow-sm sm:px-8 sm:py-10 dark:bg-emerald-950">
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h1 className=" text-2xl font-bold tracking-tight sm:text-4xl">
              My Requests
            </h1>

            <p className="mt-3 max-w-xl text-xs leading-6 text-slate-300 sm:text-base">
              Track your submitted requests, review quotations from workers, and
              manage the next steps before your service becomes a job.
            </p>
          </div>

          <Link
            href="/dashboard/customer/requests/new"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-bold text-emerald-950 shadow-sm transition hover:bg-emerald-300"
          >
            <Plus className="h-4 w-4" />
            New request
          </Link>
        </div>
      </section>

      {/* Request summary */}
      <section aria-label="Request summary">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-foreground">
            Request overview
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            A summary of requests that have not yet become jobs.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {summary.map((item) => {
            const Icon = item.icon;

            return (
              <Card
                key={item.label}
                className="rounded-2xl border-border shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <CardContent className="px-4 sm:p-5">
                  {/* <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                      {item.label}
                    </p>
                  </div> */}

                  <p className=" text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {item.value}
                  </p>

                  <p className="mt-2 text-[11px] leading-5 text-muted-foreground sm:text-xs">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Request tabs */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Your service requests
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Requests are moved out of here once they become jobs.
          </p>
        </div>

        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-muted pb-2 pt-1 sm:max-w-lg">
            <TabsTrigger
              value="pending"
              className="gap-1.5 rounded-lg text-xs sm:text-sm"
            >
              Pending
              <span className="rounded-full bg-background/80 px-1.5 py-0.5 text-[10px] font-bold sm:text-xs">
                {pendingRequests.length}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="quoted"
              className="gap-1.5 rounded-lg text-xs sm:text-sm"
            >
              Quoted
              <span className="rounded-full bg-background/80 px-1.5 py-0.5 text-[10px] font-bold sm:text-xs">
                {quotedRequests.length}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="closed"
              className="gap-1.5 rounded-lg text-xs sm:text-sm"
            >
              Closed
              <span className="rounded-full bg-background/80 px-1.5 py-0.5 text-[10px] font-bold sm:text-xs">
                {closedRequests.length}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-5">
            {renderRequests(
              pendingRequests,
              "No pending requests",
              "You don't have any requests waiting for worker responses. Create a request when you need a service.",
            )}
          </TabsContent>

          <TabsContent value="quoted" className="mt-5">
            {renderRequests(
              quotedRequests,
              "No quotations yet",
              "When workers submit quotations for your requests, they will appear here for you to review.",
            )}
          </TabsContent>

          <TabsContent value="closed" className="mt-5">
            {renderRequests(
              closedRequests,
              "No closed requests",
              "Requests that are rejected or cancelled will appear here.",
            )}
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
