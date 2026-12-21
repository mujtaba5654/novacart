import { AccessDenied } from "@/components/admin/AccessDenied";

const reasonMessages: Record<string, string> = {
  FORBIDDEN: "Your role does not include permission for that admin action.",
  INACTIVE_ACCOUNT: "This account is inactive. Contact a Super Admin for access.",
  UNAUTHORIZED: "Please sign in with an active staff account.",
};

export default function AdminAccessDeniedPage({
  searchParams,
}: {
  searchParams?: { reason?: string };
}) {
  const reason = searchParams?.reason ?? "FORBIDDEN";
  return (
    <AccessDenied
      title={reason === "INACTIVE_ACCOUNT" ? "Account inactive" : "Access denied"}
      message={reasonMessages[reason] ?? reasonMessages.FORBIDDEN}
    />
  );
}
