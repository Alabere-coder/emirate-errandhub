import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type CustomerJob = {
  id: string;
  request_id: string;
  worker_id: string;
  agreed_amount: number;
  currency: string;
  scheduled_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  workerName?: string | null;
  status: string;
  created_at: string;
  service_requests: {
    title: string;
    description: string | null;
  } | null;
};

type CustomerReview = {
  id: string;
  job_id: string;
  rating: number;
  comment: string | null;
};

const STATUS_LABELS: Record<string, string> = {
  assigned: "Assigned",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

function getStatusVariant(
  status: string,
): "default" | "destructive" | "secondary" {
  switch (status) {
    case "completed":
      return "default";

    case "cancelled":
      return "destructive";

    default:
      return "secondary";
  }
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
  }).format(amount);
}

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function CustomerJobsPage() {
  const { user, supabase } = await requireRole(["customer"]);

  // Fetch customer jobs
  // Fetch customer jobs
  const { data, error } = await supabase
    .from("jobs")
    .select(
      `
    id,
    request_id,
    worker_id,
    agreed_amount,
    currency,
    scheduled_at,
    started_at,
    completed_at,
    status,
    created_at,
    service_requests (
      title,
      description
    )
  `,
    )
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Load customer jobs error:", error);
  }

  let jobs = (data ?? []) as CustomerJob[];

  const workerIds = [
    ...new Set(jobs.map((job) => job.worker_id).filter(Boolean)),
  ];

  if (workerIds.length > 0) {
    const { data: workers, error: workersError } = await supabase
      .from("public_worker_profiles")
      .select("worker_profile_id, first_name, last_name")
      .in("worker_profile_id", workerIds);

    if (workersError) {
      console.error("Load public worker profiles error:", workersError);
    } else {
      const workerNameMap = new Map(
        (workers ?? []).map((worker) => [
          worker.worker_profile_id,
          [worker.first_name, worker.last_name].filter(Boolean).join(" "),
        ]),
      );

      jobs = jobs.map((job) => ({
        ...job,
        workerName: workerNameMap.get(job.worker_id) || null,
      }));
    }
  }

  // Fetch reviews belonging to these jobs
  const jobIds = jobs.map((job) => job.id);

  let reviews: CustomerReview[] = [];

  if (jobIds.length > 0) {
    const { data: reviewData, error: reviewError } = await supabase
      .from("reviews")
      .select("id, job_id, rating, comment")
      .eq("customer_id", user.id)
      .in("job_id", jobIds);

    if (reviewError) {
      console.error("Load customer reviews error:", reviewError);
    } else {
      reviews = (reviewData ?? []) as CustomerReview[];
    }
  }

  const reviewsByJobId = new Map(
    reviews.map((review) => [review.job_id, review]),
  );

  // Separate jobs by status
  const activeJobs = jobs.filter(
    (job) => job.status === "assigned" || job.status === "in_progress",
  );

  const completedJobs = jobs.filter((job) => job.status === "completed");

  const cancelledJobs = jobs.filter((job) => job.status === "cancelled");

  // Job card
  function JobCard({ job }: { job: CustomerJob }) {
    return (
      <Card className="group overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
        <CardHeader className="space-y-4 pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <BriefcaseBusiness className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex w-full items-center justify-between gap-2 pb-2">
                  <CardTitle className="min-w-0 text-base font-semibold leading-6 tracking-tight sm:text-lg">
                    {job.service_requests?.title ?? "Service Job"}
                  </CardTitle>

                  <div className="flex shrink-0 items-center sm:hidden">
                    <Badge
                      variant={getStatusVariant(job.status)}
                      className="rounded-full px-3 py-1 text-xs font-medium"
                    >
                      {STATUS_LABELS[job.status] ?? job.status}
                    </Badge>
                  </div>
                </div>

                {job.service_requests?.description && (
                  <p className="mt-1.5 line-clamp-1 text-sm leading-6 text-muted-foreground">
                    {job.service_requests.description}
                  </p>
                )}

                <p className="mt-2 text-xs text-muted-foreground">
                  Job reference:{" "}
                  <span className="font-medium text-foreground/80">
                    {job.id.slice(0, 8).toUpperCase()}
                  </span>
                </p>
              </div>
            </div>

            <div className="hidden shrink-0 items-center sm:flex">
              <Badge
                variant={getStatusVariant(job.status)}
                className="rounded-full px-3 py-1 text-xs font-medium"
              >
                {STATUS_LABELS[job.status] ?? job.status}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <div className="rounded-xl border border-border/60 bg-muted/30 px-3 py-3">
              <p className="text-xs font-medium text-muted-foreground">
                Agreed amount
              </p>

              <p className="mt-1 wrap-break-word text-sm font-semibold tracking-tight">
                {formatCurrency(job.agreed_amount, job.currency)}
              </p>
            </div>

            <div className="rounded-xl border border-border/60 bg-muted/30 px-3 py-3">
              <p className="text-xs font-medium text-muted-foreground">
                {job.status === "completed" ? "Completed on" : "Scheduled for"}
              </p>

              <p className="mt-1 text-sm font-semibold leading-6">
                {job.status === "completed"
                  ? formatDate(job.completed_at)
                  : formatDate(job.scheduled_at)}
              </p>
            </div>

            <div className="col-span-2 rounded-xl border border-border/60 bg-muted/30 px-3 py-3 lg:col-span-1">
              <p className="text-xs font-medium text-muted-foreground">
                Service provider
              </p>

              <p className="mt-1 truncate text-sm font-semibold">
                {job.workerName || "Service provider"}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              {job.status === "completed" && (
                <Link
                  href={`/dashboard/customer/jobs/${job.id}/review`}
                  className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground sm:w-auto"
                >
                  {reviewsByJobId.has(job.id)
                    ? "View Your Review"
                    : "Rate Worker"}
                </Link>
              )}

              <Link
                href={`/dashboard/disputes/new?jobId=${job.id}`}
                className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground sm:w-auto"
              >
                Open a dispute
              </Link>

              <Link
                href={`/dashboard/customer/requests/${job.request_id}`}
                className={`inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 hover:shadow-md sm:w-auto ${
                  job.status === "completed" ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                View Job Details
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  function EmptyState({
    title,
    description,
  }: {
    title: string;
    description: string;
  }) {
    return (
      <Card className="overflow-hidden rounded-2xl border border-dashed border-border bg-card shadow-none">
        <CardContent className="flex flex-col items-center px-6 py-12 text-center sm:py-14">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BriefcaseBusiness className="h-7 w-7" />
          </div>

          <h3 className="text-base font-semibold tracking-tight">{title}</h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 sm:space-y-10">
      {/* Page heading */}
      <section className="relative overflow-hidden rounded-2xl border border-border/60 bg-linear-to-br from-primary/10 via-card to-card p-4 shadow-sm sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-20 right-1/4 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              My Jobs
            </h1>

            <p className="mt-3 max-w-xl text-xs leading-6 text-muted-foreground sm:text-base sm:leading-7">
              Manage your ongoing services and keep track of scheduled work —
              all in one place.
            </p>
          </div>
        </div>
      </section>

      {/* Job statistics */}
      <section>
        <div className="grid grid-cols-3 gap-2 sm:min-w-67.5 sm:gap-3">
          <div className="rounded-2xl border border-border/60 bg-card p-3 text-center shadow-sm sm:p-4">
            <p className="text-2xl font-bold tracking-tight">
              {activeJobs.length}
            </p>

            <p className="mt-1 text-[11px] font-medium text-muted-foreground sm:text-xs">
              Active
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card p-3 text-center shadow-sm sm:p-4">
            <p className="text-2xl font-bold tracking-tight">
              {completedJobs.length}
            </p>

            <p className="mt-1 text-[11px] font-medium text-muted-foreground sm:text-xs">
              Completed
            </p>
          </div>

          <div className="rounded-2xl border border-border/60 bg-card p-3 text-center shadow-sm sm:p-4">
            <p className="text-2xl font-bold tracking-tight">{jobs.length}</p>

            <p className="mt-1 text-[11px] font-medium text-muted-foreground sm:text-xs">
              Total jobs
            </p>
          </div>
        </div>
      </section>

      {/* Job status tabs */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            Your Jobs
          </h2>

          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            See ongoing services and revisit your completed jobs.
          </p>
        </div>

        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid h-11 w-full grid-cols-3 rounded-xl bg-muted/70 p-1 sm:w-fit">
            <TabsTrigger
              value="active"
              className="gap-1.5 rounded-lg px-3 sm:gap-2 sm:px-5"
            >
              Active
              <span className="rounded-full bg-background/70 px-2 py-0.5 text-xs">
                {activeJobs.length}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="completed"
              className="gap-1.5 rounded-lg px-3 sm:gap-2 sm:px-5"
            >
              Completed
              <span className="rounded-full bg-background/90 px-2 py-0.5 text-xs">
                {completedJobs.length}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="cancelled"
              className="gap-1.5 rounded-lg px-3 sm:gap-2 sm:px-5"
            >
              Cancelled
              <span className="rounded-full bg-background/70 px-2 py-0.5 text-xs">
                {cancelledJobs.length}
              </span>
            </TabsTrigger>
          </TabsList>

          {/* Active jobs */}
          <TabsContent value="active" className="mt-5 space-y-4">
            {activeJobs.length === 0 ? (
              <EmptyState
                title="No active jobs"
                description="You don't have any active jobs right now. Once a quotation is accepted and a job is assigned, it will appear here."
              />
            ) : (
              <div className="grid gap-4 xl:grid-cols-2">
                {activeJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Completed jobs */}
          <TabsContent value="completed" className="mt-5 space-y-4">
            {completedJobs.length === 0 ? (
              <EmptyState
                title="No completed jobs yet"
                description="Your completed services will be collected here so you can easily revisit their details and leave a review."
              />
            ) : (
              <div className="grid gap-4 xl:grid-cols-2">
                {completedJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Cancelled jobs */}
          <TabsContent value="cancelled" className="mt-5 space-y-4">
            {cancelledJobs.length === 0 ? (
              <EmptyState
                title="No cancelled jobs"
                description="Jobs that are cancelled will appear here so you can revisit their details."
              />
            ) : (
              <div className="grid gap-4 xl:grid-cols-2">
                {cancelledJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
