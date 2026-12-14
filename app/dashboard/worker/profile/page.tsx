import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseBusiness,
  CircleAlert,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import { WorkerProfileForm } from "@/components/dashboard/worker/profile/worker-profile-form";

export default async function WorkerProfilePage() {
  const { user, profile, supabase } = await requireRole(["worker"]);

  const { data: workerProfile, error } = await supabase
    .from("worker_profiles")
    .select(
      `
      id,
      bio,
      years_of_experience,
      starting_price,
      currency,
      verification_status,
      is_available
    `,
    )
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Worker profile page error:", error);
  }

  if (!workerProfile) {
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="overflow-hidden rounded-3xl border bg-card shadow-sm">
          <div className="border-b bg-muted/20 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border bg-background text-primary">
                <UserRound className="size-6" />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  My Profile
                </h1>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Manage the professional information customers see about you.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-10">
            <div className="mx-auto flex max-w-lg flex-col items-center text-center">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                <CircleAlert className="size-7" />
              </div>

              <h2 className="mt-5 text-xl font-semibold">
                Worker profile not found
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Your worker profile has not been created yet. Please contact an
                administrator.
              </p>

              <Link
                href="/dashboard/worker"
                className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
              >
                <ArrowLeft className="size-4" />
                Return to dashboard
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const fullName =
    [profile.first_name, profile.last_name].filter(Boolean).join(" ") ||
    "Service Provider";

  const verificationStatus = (
    workerProfile.verification_status ?? "Not submitted"
  ).replaceAll("_", " ");

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Profile overview */}
      <section className="space-y-4">
        {/* Profile introduction card */}
        <div className="relative overflow-hidden  rounded-3xl  bg-card p-4 shadow-sm sm:p-8">
          <div className="relative flex flex-col max-sm:gap-0 gap-6 sm:flex-row max-sm:items-center max-sm:justify-center sm:items-center">
            <div className="flex size-20 shrink-0 items-center justify-center  rounded-3xl border border-border bg-background text-primary shadow-sm">
              <UserRound className="size-9" />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="mt-3 wrap-break-word text-2xl font-bold tracking-tight sm:text-3xl">
                My Profile
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Manage your professional information and the details customers
                see when considering your services.
              </p>
            </div>
          </div>
        </div>

        {/* Profile information cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Profile name card */}
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserRound className="size-5" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Profile name
              </p>
              <p className="mt-1 truncate font-semibold">{fullName}</p>
            </div>
          </div>

          {/* Verification status card */}
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="size-5" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Verification status
              </p>

              <p className="mt-1 truncate font-semibold capitalize">
                {verificationStatus}
              </p>

              <p className="mt-0.5 text-xs text-muted-foreground">
                Managed by the administrator
              </p>
            </div>
          </div>
        </div>
      </section>
      <div className="border-t border-border py-4" />
      {/* Professional details card */}
      <section className="">
        <WorkerProfileForm profile={workerProfile} />
      </section>
    </div>
  );
}
