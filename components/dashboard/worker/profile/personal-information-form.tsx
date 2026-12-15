"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useMemo } from "react";
import Link from "next/link";

import {
  Camera,
  CheckCircle2,
  CircleAlert,
  Clock3,
  LoaderCircle,
  Mail,
  Phone,
  Save,
} from "lucide-react";

import {
  updateWorkerProfile,
  type WorkerProfileActionState,
} from "@/lib/actions/worker-profile";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WorkerAvatarUploadForm } from "@/components/dashboard/worker/profile/worker-avatar-upload-form";

type PersonalInformationFormProps = {
  profile: {
    first_name: string;
    last_name: string;
    phone: string;
    avatar_url: string | null;
  };
  email: string;
  personalInfoUpdatedAt: string | null;
};

const initialState: WorkerProfileActionState = {};

const NAME_UPDATE_INTERVAL = 14 * 24 * 60 * 60 * 1000;

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      disabled={pending || disabled}
      className="h-10 gap-2 rounded-xl px-5"
    >
      {pending ? (
        <>
          <LoaderCircle className="size-4 animate-spin" />
          Saving...
        </>
      ) : (
        <>
          <Save className="size-4" />
          Save changes
        </>
      )}
    </Button>
  );
}

function FeedbackMessage({
  error,
  success,
}: {
  error?: string;
  success?: string;
}) {
  if (!error && !success) return null;

  return (
    <div
      role={error ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${
        error
          ? "border-destructive/20 bg-destructive/5 text-destructive"
          : "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300"
      }`}
    >
      {error ? (
        <CircleAlert className="mt-0.5 size-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
      )}

      <p className="leading-5">{error || success}</p>
    </div>
  );
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function PersonalInformationForm({
  profile,
  email,
  personalInfoUpdatedAt,
}: PersonalInformationFormProps) {
  const [state, formAction] = useActionState(updateWorkerProfile, initialState);

  const initials =
    `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`.toUpperCase() ||
    "W";

  const nextEligibleDate = useMemo(() => {
    if (!personalInfoUpdatedAt) return null;

    const lastUpdated = new Date(personalInfoUpdatedAt);

    if (Number.isNaN(lastUpdated.getTime())) return null;

    return new Date(lastUpdated.getTime() + NAME_UPDATE_INTERVAL);
  }, [personalInfoUpdatedAt]);

  const isNameUpdateRestricted =
    nextEligibleDate !== null && Date.now() < nextEligibleDate.getTime();

  return (
    <div className="space-y-8">
      {/* Profile picture */}
      <section className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Camera className="size-5" />
          </div>

          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Profile picture
            </h2>

            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              Your picture helps customers recognise you.
            </p>
          </div>
        </div>

        <div className="p-4">
          <WorkerAvatarUploadForm
            avatarUrl={profile.avatar_url}
            initials={initials}
          />
        </div>
      </section>

      <div className="border-t border-border" />

      {/* Name information */}
      <section className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Clock3 className="size-5" />
          </div>

          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Basic information
            </h2>

            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              Manage the name associated with your account.
            </p>
          </div>
        </div>

        {isNameUpdateRestricted && nextEligibleDate && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                Name changes temporarily unavailable
              </p>

              <p className="mt-1 text-sm leading-5 text-amber-800 dark:text-amber-300">
                You can update your first and last name again on{" "}
                <strong>{formatDate(nextEligibleDate)}</strong>.
              </p>

              <p className="mt-2 text-xs leading-5 text-amber-700 dark:text-amber-400">
                For account security, name changes are limited to once every 30
                days.
              </p>
            </div>
          </div>
        )}

        {personalInfoUpdatedAt && (
          <p className="text-xs text-muted-foreground">
            Last name update: {formatDate(new Date(personalInfoUpdatedAt))}
          </p>
        )}

        <form action={formAction} className="space-y-5">
          <input type="hidden" name="section" value="personal" />

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="first_name">First name</Label>

              <Input
                id="first_name"
                name="first_name"
                defaultValue={profile.first_name}
                placeholder="Enter your first name"
                autoComplete="given-name"
                maxLength={100}
                required
                readOnly={isNameUpdateRestricted}
                className="h-11 rounded-xl read-only:cursor-not-allowed read-only:bg-muted read-only:opacity-80"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="last_name">Last name</Label>

              <Input
                id="last_name"
                name="last_name"
                defaultValue={profile.last_name}
                placeholder="Enter your last name"
                autoComplete="family-name"
                maxLength={100}
                required
                readOnly={isNameUpdateRestricted}
                className="h-11 rounded-xl read-only:cursor-not-allowed read-only:bg-muted read-only:opacity-80"
              />
            </div>
          </div>

          <FeedbackMessage error={state.error} success={state.success} />

          <div className="flex justify-end border-t border-border pt-4">
            <SubmitButton disabled={isNameUpdateRestricted} />
          </div>
        </form>
      </section>

      <div className="border-t border-border" />

      {/* Email address */}
      <section className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Mail className="size-5" />
          </div>

          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Email address
            </h2>

            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              Your account email is managed separately through authentication.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="account_email">Current email address</Label>

          <Input
            id="account_email"
            value={email}
            readOnly
            disabled
            className="h-11 rounded-xl"
          />

          <p className="text-xs text-muted-foreground">
            Email address changes must be completed through the separate email
            verification process.
          </p>
        </div>
      </section>

      <div className="border-t border-border" />

      {/* Phone number */}
      <section className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Phone className="size-5" />
          </div>

          <div>
            <h2 className="text-base font-semibold tracking-tight">
              Phone number
            </h2>

            <p className="mt-1 text-sm leading-5 text-muted-foreground">
              Your phone number is used for account communication and
              verification.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="account_phone">Current phone number</Label>

          <Input
            id="account_phone"
            value={profile.phone || "No phone number added"}
            readOnly
            disabled
            className="h-11 rounded-xl"
          />
        </div>

        <Link
          href="/dashboard/worker/phone-verification"
          className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
        >
          <Phone className="size-4" />
          Manage phone
        </Link>
      </section>
    </div>
  );
}
