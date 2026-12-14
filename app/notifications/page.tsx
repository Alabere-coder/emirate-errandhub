import { redirect } from "next/navigation";
import { Bell } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { NotificationsList, type NotificationRole } from "./notifications-list";

export const dynamic = "force-dynamic";

const validRoles: NotificationRole[] = [
  "customer",
  "worker",
  "admin",
  "super_admin",
];

export default async function NotificationsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [
    { data: profile, error: profileError },
    { data: notifications, error },
  ] = await Promise.all([
    supabase.from("profiles").select("role").eq("id", user.id).single(),

    supabase
      .from("notifications")
      .select("id, type, title, message, link, is_read, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (profileError || !profile) {
    throw new Error("Unable to load your account information.");
  }

  if (error) {
    throw new Error("Unable to load notifications.");
  }

  const role: NotificationRole = validRoles.includes(
    profile.role as NotificationRole,
  )
    ? (profile.role as NotificationRole)
    : "customer";

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 pb-28 sm:p-6 sm:pb-10 lg:p-8">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Bell className="size-6" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400">
                Your activity centre
              </p>

              <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Notifications
              </h1>

              <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
                Keep track of important updates, messages, payments, and
                activity on your account.
              </p>
            </div>
          </div>
        </div>
      </div>

      <NotificationsList
        initialNotifications={notifications ?? []}
        role={role}
      />
    </main>
  );
}
