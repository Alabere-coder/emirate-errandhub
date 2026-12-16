import { SharedDashboardShell } from "@/components/dashboard/shared-dashboard-shell";

export default function DisputesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SharedDashboardShell>{children}</SharedDashboardShell>;
}
