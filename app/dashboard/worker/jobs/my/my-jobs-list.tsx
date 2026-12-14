"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import {
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  PlayCircle,
} from "lucide-react";

type Job = {
  id: string;
  agreed_amount: number | null;
  currency: string | null;
  status: string;
  scheduled_at: string | null;
  service_requests: {
    id: string;
    title: string;
    description: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    preferred_date: string | null;
    preferred_time: string | null;
    is_urgent: boolean;
  } | null;
};

type Category = "in_progress" | "completed";

function formatStatus(status: string) {
  const labels: Record<string, string> = {
    assigned: "Assigned",
    in_progress: "In Progress",
    completed: "Completed",
  };

  return (
    labels[status] ??
    status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase())
  );
}

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatCurrency(amount: number | null, currency: string | null) {
  if (amount === null) return "Amount unavailable";

  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency || "NGN",
      maximumFractionDigits: 0,
    }).format(Number(amount));
  } catch {
    return `${currency || "NGN"} ${Number(amount).toLocaleString("en-NG")}`;
  }
}

function getStatusClasses(status: string) {
  switch (status) {
    case "assigned":
      return "bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-300";
    case "in_progress":
      return "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300";
    case "completed":
      return "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300";
    default:
      return "bg-muted text-foreground ring-border";
  }
}

export function MyJobsList({ jobs }: { jobs: Job[] }) {
  const [activeCategory, setActiveCategory] = useState<Category>("in_progress");

  const inProgressJobs = useMemo(
    () =>
      jobs.filter(
        (job) => job.status === "assigned" || job.status === "in_progress",
      ),
    [jobs],
  );

  const completedJobs = useMemo(
    () => jobs.filter((job) => job.status === "completed"),
    [jobs],
  );

  const displayedJobs =
    activeCategory === "in_progress" ? inProgressJobs : completedJobs;

  return (
    <div className="space-y-6">
      {/* Category summary */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveCategory("in_progress")}
          className={`rounded-2xl border p-4 text-left transition-all sm:p-5 ${
            activeCategory === "in_progress"
              ? "border-emerald-600 bg-emerald-50/70 shadow-sm dark:bg-emerald-950/30"
              : "border-border bg-card hover:border-emerald-500/50"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="rounded-xl bg-amber-100 p-2.5 dark:bg-amber-950/50">
              <PlayCircle className="h-5 w-5 text-amber-700 dark:text-amber-300" />
            </div>

            <span className="text-xs font-medium text-muted-foreground">
              Active assignments
            </span>
          </div>

          <p className="mt-4 text-3xl font-bold tabular-nums text-foreground">
            {inProgressJobs.length}
          </p>

          <p className="mt-1 text-sm font-semibold text-foreground">
            In Progress
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveCategory("completed")}
          className={`rounded-2xl border p-4 text-left transition-all sm:p-5 ${
            activeCategory === "completed"
              ? "border-emerald-600 bg-emerald-50/70 shadow-sm dark:bg-emerald-950/30"
              : "border-border bg-card hover:border-emerald-500/50"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="rounded-xl bg-emerald-100 p-2.5 dark:bg-emerald-950/50">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />
            </div>

            <span className="text-xs font-medium text-muted-foreground">
              Finished assignments
            </span>
          </div>

          <p className="mt-4 text-3xl font-bold tabular-nums text-foreground">
            {completedJobs.length}
          </p>

          <p className="mt-1 text-sm font-semibold text-foreground">
            Completed
          </p>
        </button>
      </section>

      {/* Category heading and tabs */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              {activeCategory === "in_progress"
                ? "In Progress Jobs"
                : "Completed Jobs"}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {activeCategory === "in_progress"
                ? "Manage your assigned and ongoing service jobs."
                : "Review the service jobs you have successfully completed."}
            </p>
          </div>

          <div className="inline-flex w-fit rounded-xl border border-border bg-muted/50 p-1">
            <button
              type="button"
              onClick={() => setActiveCategory("in_progress")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeCategory === "in_progress"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              In Progress
              <span className="ml-2 text-xs tabular-nums">
                {inProgressJobs.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory("completed")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                activeCategory === "completed"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Completed
              <span className="ml-2 text-xs tabular-nums">
                {completedJobs.length}
              </span>
            </button>
          </div>
        </div>

        {/* Job list */}
        {displayedJobs.length === 0 ? (
          <Card className="border-dashed shadow-none">
            <CardContent className="flex flex-col items-center px-5 py-12 text-center">
              <div className="mb-4 rounded-2xl bg-muted p-4">
                {activeCategory === "in_progress" ? (
                  <Briefcase className="h-8 w-8 text-muted-foreground" />
                ) : (
                  <CheckCircle2 className="h-8 w-8 text-muted-foreground" />
                )}
              </div>

              <h3 className="text-lg font-semibold text-foreground">
                {activeCategory === "in_progress"
                  ? "No jobs in progress"
                  : "No completed jobs yet"}
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                {activeCategory === "in_progress"
                  ? "Jobs assigned to you will appear here. Browse available jobs to find new opportunities."
                  : "Once you successfully complete an assigned job, it will appear here."}
              </p>

              {activeCategory === "in_progress" && (
                <Button className="mt-5">
                  <Link href="/dashboard/worker/jobs">
                    Browse Available Jobs
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {displayedJobs.map((job) => {
              const request = job.service_requests;

              return (
                <div
                  key={job.id}
                  className="p-5 transition-colors hover:bg-muted/30 sm:p-6"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${getStatusClasses(job.status)}`}
                        >
                          {formatStatus(job.status)}
                        </span>

                        {request?.is_urgent && (
                          <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20 dark:bg-red-950/40 dark:text-red-300">
                            Urgent
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-foreground">
                          {request?.title ?? "Service Job"}
                        </h3>

                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                          {request?.description || "No description provided."}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted-foreground">
                        {(request?.city ||
                          request?.state ||
                          request?.address) && (
                          <div className="flex items-start gap-2">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>
                              {[request.address, request.city, request.state]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </div>
                        )}

                        <div className="flex items-start gap-2">
                          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{formatDate(job.scheduled_at)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-3 border-t border-border pt-4 lg:min-w-52 lg:items-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                      <p className="text-xl font-bold text-foreground">
                        {formatCurrency(job.agreed_amount, job.currency)}
                      </p>

                      <Button>
                        <Link href={`/dashboard/worker/jobs/my/${job.id}`}>
                          View Job
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
