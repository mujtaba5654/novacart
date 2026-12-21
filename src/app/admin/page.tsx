import { DashboardCards } from "@/components/admin/DashboardCards";
import { AdminShell } from "@/components/admin/AdminShell";
import { requirePagePermission } from "@/server/guards";
import { getDashboardData } from "@/server/services/dashboard.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await requirePagePermission("dashboard.view");
  const data = await getDashboardData();

  return (
    <AdminShell
      title="Dashboard"
      description={`Welcome back, ${user.name}. Review store health and pending work from one place.`}
    >
      <DashboardCards data={data} role={user.role} />
    </AdminShell>
  );
}
