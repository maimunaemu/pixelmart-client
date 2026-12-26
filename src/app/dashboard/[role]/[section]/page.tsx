import { notFound } from "next/navigation";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { isRole } from "@/lib/auth-utils";
import { dashboardItem } from "@/lib/dashboard-navigation";

export default async function DashboardSectionPage({
  params,
}: {
  params: Promise<{ role: string; section: string }>;
}) {
  const { role, section } = await params;
  if (!isRole(role) || !dashboardItem(role, section)) notFound();

  return <DashboardView role={role} section={section} />;
}
