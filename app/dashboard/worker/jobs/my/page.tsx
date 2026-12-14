import Link from "next/link";

import { requireRole } from "@/lib/auth/require-role";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { Briefcase } from "lucide-react";

import { MyJobsList } from "./my-jobs-list";

export default async function WorkerMyJobsPage() {
  const { user, supabase } = await requireRole(["worker"]);

  const { data: workerProfile, error: workerProfileError } = await supabase
    .from("worker_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (workerProfileError) {
    console.error("Worker profile lookup error:", workerProfileError);

    return (
      <div className="mx-auto max-w-7xl space-y-6 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold">My Jobs</h1>

        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-destructive">
              Unable to load your worker profile. Please try again.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!workerProfile) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 py-8 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-2xl font-semibold">My Jobs</h1>
          <p className="text-muted-foreground">
            Jobs assigned to you will appear here.
          </p>
        </div>

        <Card>
          <CardContent className="py-10 text-center">
            <Briefcase className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />

            <h2 className="font-semibold">Worker profile not found</h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Complete your worker profile before managing jobs.
            </p>

            <Button className="mt-5">
              <Link href="/dashboard/worker/profile">
                Complete worker profile
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { data: jobs, error } = await supabase
    .from("jobs")
    .select(
      `
      id,
      request_id,
      quote_id,
      customer_id,
      worker_id,
      agreed_amount,
      currency,
      status,
      scheduled_at,
      started_at,
      completed_at,
      created_at,
      updated_at,
      service_requests (
        id,
        title,
        description,
        address,
        city,
        state,
        preferred_date,
        preferred_time,
        is_urgent
      )
    `,
    )
    .eq("worker_id", workerProfile.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Worker jobs error:", error);

    return (
      <div className="mx-auto max-w-7xl space-y-6 py-8 sm:px-6 lg:px-8">
        <div>
          <h1 className="text-2xl font-semibold">My Jobs</h1>
          <p className="text-muted-foreground">
            Manage the service jobs assigned to you.
          </p>
        </div>

        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-destructive">Unable to load your jobs.</p>

            <p className="mt-2 text-sm text-muted-foreground">
              Please refresh the page and try again.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const allJobs = (jobs ?? []).map((job) => {
    const request = Array.isArray(job.service_requests)
      ? job.service_requests[0]
      : job.service_requests;

    return {
      ...job,
      service_requests: request ?? null,
    };
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8 py-8 sm:px-6 lg:px-8">
      <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            WORKER WORKSPACE
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            My Jobs
          </h1>

          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            Keep track of your active assignments and completed service jobs.
          </p>
        </div>

        <Link
          href="/dashboard/worker/jobs"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Briefcase className="h-4 w-4" />
          Browse Available Jobs
        </Link>
      </section>

      <MyJobsList jobs={allJobs} />
    </div>
  );
}
