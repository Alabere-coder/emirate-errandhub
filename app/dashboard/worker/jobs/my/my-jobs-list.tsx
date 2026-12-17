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

          <div className="rounded-xl border border-border bg-muted/50 p-1 sm:w-fit">
            <button
              type="button"
              onClick={() => setActiveCategory("in_progress")}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors max-sm:w-1/2 ${
                activeCategory === "in_progress"
                  ? "bg-card text-emerald-500 shadow-sm"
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
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors max-sm:w-1/2 ${
                activeCategory === "completed"
                  ? "bg-card text-emerald-500 shadow-sm"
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

        {displayedJobs.length === 0 ? (
          <Card className="border-dashed shadow-none">
            <CardContent className="flex flex-col items-center px-4 py-12 text-center">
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
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {displayedJobs.map((job) => {
              const request = job.service_requests;

              return (
                <Card
                  key={job.id}
                  className="group overflow-hidden border-border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
                >
                  <CardContent className="flex h-full flex-col px-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusClasses(job.status)}`}
                        >
                          {formatStatus(job.status)}
                        </span>

                        {request?.is_urgent && (
                          <span className="inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-600/20 dark:bg-red-950/40 dark:text-red-300">
                            Urgent
                          </span>
                        )}
                      </div>

                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Briefcase className="size-5" />
                      </div>
                    </div>

                    <div className="mt-5 flex-1">
                      <h3 className="text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary sm:text-lg">
                        {request?.title ?? "Service Job"}
                      </h3>

                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                        {request?.description || "No description provided."}
                      </p>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-border pt-4">
                      {(request?.city ||
                        request?.state ||
                        request?.address) && (
                        <div className="flex items-start gap-3 text-sm text-muted-foreground">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground/70" />
                          <span className="min-w-0 leading-5">
                            {[request.address, request.city, request.state]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </div>
                      )}

                      <div className="flex items-start gap-3 text-sm text-muted-foreground">
                        <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground/70" />
                        <span className="leading-5">
                          {formatDate(job.scheduled_at)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-muted-foreground">
                          Agreed amount
                        </p>
                        <p className="mt-1 text-lg font-bold tracking-tight text-foreground">
                          {formatCurrency(job.agreed_amount, job.currency)}
                        </p>
                      </div>

                      <Button className="shrink-0">
                        <Link href={`/dashboard/worker/jobs/my/${job.id}`}>
                          View Job
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
