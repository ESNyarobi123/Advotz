import { DashboardShell } from "@/features/shell/DashboardShell";

export default function AdvertiserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell role="ADVERTISER">{children}</DashboardShell>;
}
