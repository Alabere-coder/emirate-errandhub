import { SharedDashboardShell } from "@/components/dashboard/shared-dashboard-shell";

export default function SupportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SharedDashboardShell>{children}</SharedDashboardShell>;
}
