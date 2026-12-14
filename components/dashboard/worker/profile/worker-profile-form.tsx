"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Coins,
  LoaderCircle,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import {
  updateWorkerProfile,
  type WorkerProfileActionState,
} from "@/lib/actions/worker-profile";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type WorkerProfileFormProps = {
  profile: {
    bio: string | null;
    years_of_experience: number | null;
    starting_price: number | null;
    currency: string;
    is_available: boolean;
    verification_status: string;
  };
};

const initialState: WorkerProfileActionState = {};

function SubmitButton({ label = "Save changes" }: { label?: string }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      disabled={pending}
      size="sm"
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
          {label}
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

const verificationStyles: Record<string, string> = {
  approved:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300",
  rejected: "border-destructive/20 bg-destructive/5 text-destructive",
  pending:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
  under_review:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300",
};

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof UserRound;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
        <Icon className="size-5" />
      </div>

      <div className="min-w-0">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-5 text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}

function SectionForm({
  section,
  children,
}: {
  section: string;
  children: React.ReactNode;
}) {
  const [state, formAction] = useActionState(updateWorkerProfile, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="section" value={section} />

      {children}

      <FeedbackMessage error={state.error} success={state.success} />

      <div className="flex justify-end border-t border-border pt-4">
        <SubmitButton />
      </div>
    </form>
  );
}

export function WorkerProfileForm({ profile }: WorkerProfileFormProps) {
  const verificationStatus = profile.verification_status.toLowerCase();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">
      {/* Professional information */}
      <section className="space-y-5">
        <SectionForm section="professional">
          <SectionHeading
            icon={UserRound}
            title="Professional information"
            description="Introduce yourself and highlight the experience you bring to each job."
          />

          <div className="grid gap-5">
            <div className="space-y-2">
              <Label htmlFor="bio">Professional bio</Label>

              <Textarea
                id="bio"
                name="bio"
                defaultValue={profile.bio ?? ""}
                placeholder="Tell customers about your experience, skills and the services you provide..."
                rows={5}
                maxLength={2000}
                className="min-h-32 resize-y rounded-xl"
              />

              <p className="text-xs text-muted-foreground">
                Explain what you specialise in and what makes your service
                valuable to customers.
              </p>
            </div>

            <div className="max-w-sm space-y-2">
              <Label htmlFor="years_of_experience">Years of experience</Label>

              <div className="relative">
                <BriefcaseBusiness className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="years_of_experience"
                  name="years_of_experience"
                  type="number"
                  min="0"
                  step="1"
                  defaultValue={profile.years_of_experience ?? 0}
                  className="h-11 rounded-xl pl-10"
                />
              </div>
            </div>
          </div>
        </SectionForm>
      </section>

      <div className="border-t border-border" />

      {/* Pricing preferences */}
      <section className="space-y-5">
        <SectionForm section="pricing">
          <SectionHeading
            icon={Coins}
            title="Pricing preferences"
            description="Set a starting price to help customers understand your rates."
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="starting_price">Starting price</Label>

              <Input
                id="starting_price"
                name="starting_price"
                type="number"
                min="0"
                step="0.01"
                defaultValue={profile.starting_price ?? 0}
                className="h-11 rounded-xl"
              />

              <p className="text-xs text-muted-foreground">
                Your final quotation can vary depending on the job.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Preferred currency</Label>

              <select
                id="currency"
                name="currency"
                defaultValue={profile.currency || "NGN"}
                className="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              >
                <option value="NGN">NGN — Nigerian Naira</option>
                <option value="USD">USD — US Dollar</option>
                <option value="GBP">GBP — British Pound</option>
                <option value="EUR">EUR — Euro</option>
              </select>

              <p className="text-xs text-muted-foreground">
                Choose the currency you use when quoting for work.
              </p>
            </div>
          </div>
        </SectionForm>
      </section>

      <div className="border-t border-border" />

      {/* Availability */}
      <section className="space-y-5">
        <SectionForm section="availability">
          <SectionHeading
            icon={Clock3}
            title="Work availability"
            description="Control whether customers can find you for new jobs."
          />

          <label
            htmlFor="is_available"
            className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border p-4 transition-colors hover:bg-muted/40"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                  profile.is_available
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <CheckCircle2 className="size-5" />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  Available for new jobs
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {profile.is_available
                    ? "You're available to receive job opportunities and submit quotations."
                    : "You're currently unavailable for new job opportunities."}
                </p>
              </div>
            </div>

            <input
              id="is_available"
              name="is_available"
              type="checkbox"
              value="true"
              defaultChecked={profile.is_available}
              className="size-5 shrink-0 cursor-pointer accent-primary"
            />
          </label>
        </SectionForm>
      </section>

      <div className="border-t border-border" />

      {/* Verification - read only */}
      <section className="space-y-5">
        <SectionHeading
          icon={ShieldCheck}
          title="Account verification"
          description="Your verification status is managed by the administrator."
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BadgeCheck className="size-4 shrink-0" />
            <span>Current verification status</span>
          </div>

          <span
            className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${
              verificationStyles[verificationStatus] ??
              "border-border bg-muted text-foreground"
            }`}
          >
            <span className="size-1.5 rounded-full bg-current" />
            {profile.verification_status.replaceAll("_", " ")}
          </span>
        </div>
      </section>
    </div>
  );
}
