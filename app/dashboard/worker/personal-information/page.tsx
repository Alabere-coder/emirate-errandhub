import { ShieldCheck } from "lucide-react";

import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";
import { PersonalInformationForm } from "@/components/dashboard/worker/profile/personal-information-form";

export default async function WorkerPersonalInformationPage() {
  const { user, profile } = await requireRole(["worker"]);
  const supabase = await createClient();

  const { data: personalInfo, error: personalInfoError } = await supabase
    .from("profiles")
    .select("personal_info_updated_at")
    .eq("id", user.id)
    .single();

  if (personalInfoError) {
    console.error(
      "Worker personal information lookup error:",
      personalInfoError,
    );

    throw new Error("Unable to load your personal information.");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <PersonalInformationForm
        profile={{
          first_name: profile.first_name ?? "",
          last_name: profile.last_name ?? "",
          phone: profile.phone ?? "",
          avatar_url: profile.avatar_url ?? null,
        }}
        email={user.email ?? ""}
        personalInfoUpdatedAt={personalInfo.personal_info_updated_at}
      />

      <section className="rounded-2xl border border-border bg-muted/20 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />

          <div>
            <h2 className="text-sm font-semibold">Keep your account secure</h2>

            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Your email and phone number help protect your account. Email
              changes must be completed through the authentication process,
              while phone-number changes require verification.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
