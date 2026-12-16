import { SharedDashboardShell } from "@/components/dashboard/shared-dashboard-shell";

export default function NotificationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SharedDashboardShell>{children}</SharedDashboardShell>;
}
