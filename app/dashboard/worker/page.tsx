import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, UserRound } from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import AvailableJobsList from "./jobs/available-jobs-list";
import { DashboardHeading } from "@/components/dashboard/dashboard-heading";

const INACTIVE_ASSIGNMENT_STATUSES = [
  "cancelled",
  "canceled",
  "declined",
  "rejected",
  "withdrawn",
];

type Relation<T> = T | T[] | null;

type RequestAssignment = {
  id: string;
  worker_id: string | null;
  status: string;
};

type RequestRecord = {
  id: string;
  title: string;
  description: string | null;
  budget: number | null;
  currency: string;
  status: string;
  is_urgent: boolean;
  preferred_date: string | null;
  preferred_time: string | null;
  city: string | null;
  state: string | null;
  created_at: string;
  service_categories: Relation<{ id: string; name: string }>;
  services: Relation<{ id: string; name: string }>;
  service_request_workers: Relation<RequestAssignment>;
};

function firstRelation<T>(relation: Relation<T>): T | null {
  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }

  return relation;
}

export default async function WorkerDashboardPage() {
  const { user, profile, supabase } = await requireRole(["worker"]);

  const { data: workerProfile, error: workerProfileError } = await supabase
    .from("worker_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (workerProfileError) {
    console.error("Worker dashboard profile error:", workerProfileError);
  }

  if (!workerProfile) {
    return (
      <main className="min-h-screen bg-background px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <UserRound className="h-6 w-6" />
          </div>

          <h1 className="mt-4 text-xl font-semibold text-foreground">
            Complete your worker profile
          </h1>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            We couldn't find your worker profile. Complete your profile before
            browsing available service requests.
          </p>

          <Link
            href="/dashboard/worker/profile"
            className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            Go to profile
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    );
  }

  const [requestsResult, savedJobsResult] = await Promise.all([
    supabase
      .from("service_requests")
      .select(
        `
        id,
        title,
        description,
        budget,
        currency,
        status,
        is_urgent,
        preferred_date,
        preferred_time,
        city,
        state,
        created_at,
        service_categories (
          id,
          name
        ),
        services (
          id,
          name
        ),
        service_request_workers (
          id,
          worker_id,
          status
        )
      `,
      )
      .in("status", ["pending", "quoted"])
      .order("created_at", { ascending: false }),

    supabase
      .from("worker_saved_jobs")
      .select("request_id")
      .eq("worker_id", workerProfile.id),
  ]);

  if (requestsResult.error) {
    console.error("Worker available requests error:", requestsResult.error);
  }

  if (savedJobsResult.error) {
    console.error("Worker saved jobs error:", savedJobsResult.error);
  }

  const savedRequestIds = new Set(
    (savedJobsResult.data ?? []).map((item) => item.request_id),
  );

  const jobs = ((requestsResult.data ?? []) as RequestRecord[])
    .map((request) => {
      const assignmentsRelation = request.service_request_workers;
      const assignments = Array.isArray(assignmentsRelation)
        ? assignmentsRelation
        : assignmentsRelation
          ? [assignmentsRelation]
          : [];

      const activeAssignments = assignments.filter(
        (assignment) =>
          assignment.worker_id &&
          !INACTIVE_ASSIGNMENT_STATUSES.includes(
            assignment.status.toLowerCase(),
          ),
      );

      const directAssignment =
        activeAssignments.find(
          (assignment) => assignment.worker_id === workerProfile.id,
        ) ?? null;

      // Exclude requests assigned to another worker.
      if (activeAssignments.length > 0 && !directAssignment) {
        return null;
      }

      const category = firstRelation(request.service_categories);
      const service = firstRelation(request.services);

      return {
        id: request.id,
        title: request.title,
        description: request.description,
        budget: request.budget,
        currency: request.currency || "NGN",
        status: request.status,
        is_urgent: request.is_urgent,
        preferred_date: request.preferred_date,
        preferred_time: request.preferred_time,
        city: request.city,
        state: request.state,
        created_at: request.created_at,
        category,
        service,
        directAssignment: directAssignment
          ? {
              id: directAssignment.id,
              status: directAssignment.status,
            }
          : null,
        isSaved: savedRequestIds.has(request.id),
      };
    })
    .filter((job): job is NonNullable<typeof job> => job !== null);

  const firstName = profile.first_name || "there";

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl space-y-6  sm:px-6 lg:px-8 lg:py-8">
        <DashboardHeading />
        {/* Welcome header */}

        <section className="flex flex-col gap-3 my-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Find your next job
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Find new opportunities, manage your quotations, and keep track of
              your jobs in one place.
            </p>
          </div>

          <Link
            href="/dashboard/worker/jobs/my"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:border-emerald-300 hover:bg-muted dark:hover:border-emerald-800"
          >
            <BriefcaseBusiness className="h-4 w-4" />
            My jobs
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <AvailableJobsList jobs={jobs} />
      </div>
    </main>
  );
}
