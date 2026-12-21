import { AdminEmptyState } from "@/components/admin/EmptyState";
import { AdminShell } from "@/components/admin/AdminShell";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { StaffRoleForm } from "@/components/forms/StaffRoleForm";
import { StaffStatusForm } from "@/components/forms/StaffStatusForm";
import type { StaffDto } from "@/lib/types";
import { requirePagePermission } from "@/server/guards";
import { listStaff } from "@/server/services/staff.service";

export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  await requirePagePermission("staff.manage");
  const staff = await listStaff();

  const columns: Array<DataTableColumn<StaffDto>> = [
    { key: "name", header: "Account", render: (member) => (
      <div>
        <p className="font-medium text-slate-900">{member.name}</p>
        <p className="text-xs text-slate-500">{member.email}</p>
      </div>
    ) },
    { key: "status", header: "Status", render: (member) => (
      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${member.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
        {member.isActive ? "Active" : "Inactive"}
      </span>
    ) },
    { key: "role", header: "Role", render: (member) => <StaffRoleForm staffId={member.id} role={member.role} /> },
    { key: "actions", header: "Actions", render: (member) => <StaffStatusForm staffId={member.id} isActive={member.isActive} /> },
  ];

  return (
    <AdminShell
      title="Staff access"
      description="Assign roles and active status. Legacy Admin accounts are shown as Super Admin."
    >
      {staff.length === 0 ? (
        <AdminEmptyState title="No staff accounts" message="Staff accounts appear here after they are assigned an admin role." />
      ) : (
        <DataTable columns={columns} rows={staff} getRowKey={(member) => member.id} emptyMessage="No staff accounts found." />
      )}
    </AdminShell>
  );
}
