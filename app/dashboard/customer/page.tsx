import Link from "next/link";
import type { ReactNode } from "react";

import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Heart,
  Plus,
  Search,
  UserRound,
} from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import { getUserLocalizationPreferences } from "@/lib/localization/get-preferences";
import { formatDate, formatDateTime } from "@/lib/localization/format";
import { CampaignBanners } from "@/components/marketing/campaign-banners";
import { DashboardHeading } from "@/components/dashboard/dashboard-heading";

const requestStatusLabels: Record<string, string> = {
  pending: "Pending",
  quoted: "Quotations received",
  accepted: "Accepted",
  assigned: "Worker assigned",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
  rejected: "Rejected",
};

const jobStatusLabels: Record<string, string> = {
  assigned: "Worker assigned",
  in_progress: "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const statusStyles: Record<string, string> = {
  pending:
    "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-500/20",
  quoted:
    "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-300 dark:ring-blue-500/20",
  accepted:
    "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-950/40 dark:text-indigo-300 dark:ring-indigo-500/20",
  assigned:
    "bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-950/40 dark:text-violet-300 dark:ring-violet-500/20",
  in_progress:
    "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/40 dark:text-sky-300 dark:ring-sky-500/20",
  completed:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-500/20",
  cancelled: "bg-muted text-muted-foreground ring-slate-500/20",
  rejected:
    "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-500/20",
};

function getStatusStyle(status: string) {
  return (
    statusStyles[status] ?? "bg-muted text-muted-foreground ring-slate-500/20"
  );
}

export default async function CustomerDashboardPage() {
  const { profile, supabase } = await requireRole(["customer"]);
  const preferences = await getUserLocalizationPreferences();

  const firstName = profile.first_name || "there";

  const { data: requests, error: requestsError } = await supabase
    .from("service_requests")
    .select("id, title, status, created_at")
    .eq("customer_id", profile.id)
    .order("created_at", { ascending: false })
    .limit(5);

  if (requestsError) {
    console.error("Customer dashboard requests error:", requestsError);
  }

  const { data: jobs, error: jobsError } = await supabase
    .from("jobs")
    .select(
      `
        id,
        request_id,
        agreed_amount,
        currency,
        status,
        scheduled_at,
        service_requests (
          id,
          title
        )
      `,
    )
    .eq("customer_id", profile.id)
    .in("status", ["assigned", "in_progress"])
    .order("created_at", { ascending: false })
    .limit(5);

  if (jobsError) {
    console.error("Customer dashboard jobs error:", jobsError);
  }

  // Count quotations awaiting the customer's review.
  const { count: pendingQuotesCount, error: quotesCountError } = await supabase
    .from("quotes")
    .select("id, service_requests!inner(customer_id)", {
      count: "exact",
      head: true,
    })
    .eq("service_requests.customer_id", profile.id)
    .eq("status", "pending");

  if (quotesCountError) {
    console.error("Customer dashboard quotes count error:", quotesCountError);
  }

  // Count all completed jobs belonging to this customer.
  const { count: completedJobsCount, error: completedJobsError } =
    await supabase
      .from("jobs")
      .select("id", { count: "exact", head: true })
      .eq("customer_id", profile.id)
      .eq("status", "completed");

  if (completedJobsError) {
    console.error(
      "Customer dashboard completed jobs count error:",
      completedJobsError,
    );
  }

  const recentRequests = requests ?? [];
  const activeJobs = jobs ?? [];
  const pendingQuotes = pendingQuotesCount ?? 0;

  const activeRequests = recentRequests.filter((request) =>
    ["pending", "quoted", "accepted", "assigned", "in_progress"].includes(
      request.status,
    ),
  ).length;

  const completedRequests = completedJobsCount ?? 0;

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl space-y-7 px-0 sm:space-y-9 sm:px-6 sm:py-9 lg:px-8">
        {/* Welcome banner */}
        <DashboardHeading />

        <section className=" sm:px-0">
          <div className="mb-6 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Your overview
              </h2>
            </div>

            <Link
              href="/dashboard/customer/requests"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 transition hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 sm:text-sm"
            >
              View requests
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-3">
            <OverviewCard
              value={activeRequests}
              description="Active latest requests"
              accent="bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
            />

            <OverviewCard
              value={pendingQuotes}
              description="Quotes Awaiting res."
              accent="bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
            />

            <OverviewCard
              value={completedRequests}
              description="Completed jobs"
              accent="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
            />
          </div>
        </section>

        <section className="relative sm:hidden overflow-hidden rounded-2xl text-white shadow-sm sm:rounded-3xl sm:px-9 sm:py-10 ">
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="mt-5 flex flex-col gap-3 min-[420px]:flex-row sm:mt-6">
              <Link
                href="/dashboard/customer/requests/new"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-teal-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-400/30"
              >
                <Plus className="h-4 w-4" />
                Request a service
              </Link>

              <Link
                href="/services"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20"
              >
                Explore services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Customer marketing campaigns */}
        <div className=" sm:px-0">
          <CampaignBanners placement="customer_dashboard" />
        </div>

        <section className="relative max-sm:hidden isolate overflow-hidden rounded-2xl bg-emerald-950 px-5 py-7 text-white shadow-sm sm:rounded-3xl sm:px-9 sm:py-10 dark:bg-emerald-950">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 right-1/3 h-56 w-56 rounded-full bg-teal-400/10 blur-3xl" />

          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-100/75 sm:mt-3 sm:text-base">
                What do you need help with today? Find trusted professionals,
                manage your requests, and keep your jobs on track.
              </p>

              <div className="mt-5 flex flex-col gap-3 min-[420px]:flex-row sm:mt-6">
                <Link
                  href="/dashboard/customer/requests/new"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-teal-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-400/30"
                >
                  <Plus className="h-4 w-4" />
                  Request a service
                </Link>

                <Link
                  href="/services"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-medium text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20"
                >
                  Explore services
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="hidden shrink-0 sm:flex sm:h-24 sm:w-24 sm:items-center sm:justify-center sm:rounded-3xl sm:border sm:border-white/10 sm:bg-white/5">
              <BriefcaseBusiness className="h-11 w-11 text-teal-300" />
            </div>
          </div>
        </section>

        {/* Overview */}

        {/* Active jobs */}
        <section className=" sm:px-0">
          <div className="mb-4 flex justify-between gap-2 sm:mb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Active jobs
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Keep up with the services currently underway.
              </p>
            </div>

            <Link
              href="/dashboard/customer/jobs"
              className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-foreground transition hover:text-emerald-700 dark:hover:text-emerald-400"
            >
              View all jobs
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {activeJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-5 py-8 text-center sm:px-6 sm:py-9">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <BriefcaseBusiness className="h-6 w-6" />
              </div>

              <h3 className="mt-4 font-semibold text-foreground">
                No active jobs right now
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                When a quotation is accepted and a job is assigned, you will see
                its progress here.
              </p>

              <Link
                href="/services"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-medium text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/20"
              >
                Explore services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
              {activeJobs.map((job) => {
                const request = Array.isArray(job.service_requests)
                  ? job.service_requests[0]
                  : job.service_requests;

                return (
                  <Link
                    key={job.id}
                    href={`/dashboard/customer/requests/${job.request_id}`}
                    className="group rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md dark:hover:border-emerald-800 sm:p-6"
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 sm:h-12 sm:w-12">
                        <BriefcaseBusiness className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="min-w-0 flex-1 font-semibold text-foreground transition group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                            {request?.title || "Service job"}
                          </h3>

                          <StatusBadge status={job.status} />
                        </div>

                        <p className="mt-2 text-base font-bold tracking-tight text-foreground">
                          {job.currency}{" "}
                          {Number(job.agreed_amount).toLocaleString("en-NG")}
                        </p>

                        {job.scheduled_at && (
                          <p className="mt-2.5 flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
                            <CalendarDays className="h-4 w-4 shrink-0" />
                            {formatDateTime(job.scheduled_at, preferences)}
                          </p>
                        )}

                        <span className="mt-4 inline-flex items-center justify-self-end gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                          View job details
                          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Quick access */}
        <section className=" sm:px-0">
          <div className="mb-4">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Quick access
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Your frequently used shortcuts.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <DashboardCard
              href="/services"
              icon={<Search className="h-5 w-5" />}
              title="Find a service"
              description="Discover services and professionals."
              accent="bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300"
            />

            <DashboardCard
              href="/dashboard/customer/requests"
              icon={<ClipboardList className="h-5 w-5" />}
              title="My requests"
              description="Track requests and review quotations."
              accent="bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300"
            />

            <DashboardCard
              href="/dashboard/customer/favorites"
              icon={<Heart className="h-5 w-5" />}
              title="Favorites"
              description="Return to your saved providers."
              accent="bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
            />

            <DashboardCard
              href="/dashboard/customer/profile"
              icon={<UserRound className="h-5 w-5" />}
              title="My profile"
              description="Manage your account details."
              accent="bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300"
            />
          </div>
        </section>

        {/* Recent requests */}
        <section className=" sm:px-0">
          <div className="mb-4 flex justify-between items-center gap-2 sm:mb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Recent requests
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Follow your latest service requests and quotations.
              </p>
            </div>

            <Link
              href="/dashboard/customer/requests"
              className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-foreground transition hover:text-emerald-700 dark:hover:text-emerald-400"
            >
              View all requests
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recentRequests.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card px-5 py-9 text-center shadow-sm sm:px-6 sm:py-10">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300">
                <ClipboardList className="h-7 w-7" />
              </div>

              <h3 className="mt-4 text-base font-semibold text-foreground">
                Your next task starts here
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Tell us what you need help with and receive quotations from
                professionals who can get the job done.
              </p>

              <Link
                href="/dashboard/customer/requests/new"
                className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/20"
              >
                <Plus className="h-4 w-4" />
                Create your first request
              </Link>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <div className="divide-y divide-border">
                {recentRequests.map((request) => (
                  <Link
                    key={request.id}
                    href={`/dashboard/customer/requests/${request.id}`}
                    className="group flex items-center gap-3 p-4 transition hover:bg-muted/60 sm:justify-between sm:px-6 sm:py-5"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground transition group-hover:bg-teal-50 group-hover:text-teal-700 dark:group-hover:bg-teal-950/50 dark:group-hover:text-teal-300">
                        <ClipboardList className="h-5 w-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold text-foreground sm:text-base">
                          {request.title}
                        </h3>

                        <p className="mt-1 text-xs text-muted-foreground">
                          Created {formatDate(request.created_at, preferences)}
                        </p>

                        <div className="mt-2 sm:hidden">
                          <StatusBadge status={request.status} />
                        </div>
                      </div>
                    </div>

                    <div className="hidden items-center gap-4 sm:flex">
                      <StatusBadge status={request.status} />
                    </div>

                    <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/70 transition group-hover:translate-x-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Bottom call to action - desktop */}
        <section className="mx-4 mb-4 hidden overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 dark:border-emerald-900/60 dark:bg-emerald-950/30 sm:mx-0 sm:mb-0 sm:block sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                Need a helping hand?
              </p>

              <h2 className="mt-2 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Get your next task taken care of.
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Describe what you need, choose your preferred schedule and
                location, and receive quotations from professionals.
              </p>
            </div>

            <Link
              href="/dashboard/customer/requests/new"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/20"
            >
              Request a service
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function DashboardCard({
  href,
  icon,
  title,
  description,
  accent,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  description: string;
  accent: string;
}) {
  return (
    <Link
      href={href}
      className="group flex min-h-36 flex-col rounded-2xl border border-border/80 bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md sm:min-h-40 sm:p-5 dark:hover:border-emerald-800"
    >
      <div className="flex items-start justify-between gap-2">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}
        >
          {icon}
        </div>

        <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/50 transition group-hover:translate-x-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-400" />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-foreground sm:text-base">
        {title}
      </h3>

      <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
        {description}
      </p>
    </Link>
  );
}

function OverviewCard({
  value,
  description,
  accent,
}: {
  value: number;
  description: string;
  accent: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-6">
      <p className="mt-3 text-xl font-bold tracking-tight text-foreground tabular-nums sm:mt-4 sm:text-3xl">
        {value}
      </p>

      <p className="mt-1 text-[11px] leading-4 text-center text-muted-foreground sm:text-xs sm:leading-5">
        {description}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const label =
    requestStatusLabels[status] ??
    jobStatusLabels[status] ??
    status.replaceAll("_", " ");

  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ring-inset sm:px-3 sm:text-xs ${getStatusStyle(status)}`}
    >
      {label}
    </span>
  );
}
