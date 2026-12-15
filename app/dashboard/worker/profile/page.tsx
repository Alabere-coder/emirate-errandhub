import Image from "next/image";
import Link from "next/link";

import {
  ArrowLeft,
  BadgeCheck,
  CircleAlert,
  Pencil,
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
        <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="border-b border-border bg-muted/20 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-background text-primary">
                <UserRound className="size-6" />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  My Professional Profile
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
                className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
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

  const initials =
    [profile.first_name, profile.last_name]
      .filter(Boolean)
      .map((name) => name.charAt(0).toUpperCase())
      .join("") || "U";

  const verificationStatus = (
    workerProfile.verification_status ?? "not_submitted"
  )
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

  const isVerified = workerProfile.verification_status === "approved";

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Professional profile header */}
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div className="bg-emerald-950 px-5 py-7 text-white sm:px-8 sm:py-9">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/10 text-xl font-bold text-white shadow-lg">
                {profile.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={fullName}
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  initials
                )}
              </div>

              <div className="min-w-0">
                <h1 className="mt-1 truncate text-xl font-bold tracking-tight sm:text-2xl">
                  {fullName}
                </h1>

                <p className="mt-1 text-sm text-emerald-100/80">
                  Service Provider
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                      isVerified
                        ? "border-emerald-300/30 bg-emerald-400/15 text-emerald-100"
                        : "border-amber-300/30 bg-amber-400/15 text-amber-100"
                    }`}
                  >
                    {isVerified ? (
                      <BadgeCheck className="size-3.5" />
                    ) : (
                      <CircleAlert className="size-3.5" />
                    )}
                    {verificationStatus}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                      workerProfile.is_available
                        ? "border-emerald-300/30 bg-emerald-400/15 text-emerald-100"
                        : "border-white/20 bg-white/10 text-white/80"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        workerProfile.is_available
                          ? "bg-emerald-300"
                          : "bg-white/50"
                      }`}
                    />
                    {workerProfile.is_available
                      ? "Available for jobs"
                      : "Currently unavailable"}
                  </span>
                </div>
              </div>
            </div>

            <div className="sm:ml-auto">
              <Link
                href="/dashboard/worker/personal-information"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-medium text-white transition-colors hover:bg-white/20"
              >
                <Pencil className="size-4" />
                Personal information
              </Link>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <div className="rounded-2xl border border-border bg-muted/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Profile visibility
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {isVerified ? "Verified professional" : "Verification required"}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-muted/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Profile management
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              Update your professional details below
            </p>
          </div>
        </div>
      </section>

      {/* Professional information */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            Professional details
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Update your experience, description, pricing and availability.
          </p>
        </div>

        <WorkerProfileForm profile={workerProfile} />
      </section>
    </div>
  );
}
