import type { PrismaClient } from "@prisma/client";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isAdminRole } from "@/lib/permissions";
import type { AccountSummary, Permission } from "@/lib/types";

type GuardResult = { user: AccountSummary; response: null } | { user: null; response: NextResponse };

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function jsonError(code: string, message: string, status: number): NextResponse {
  return NextResponse.json({ error: { code, message } }, { status });
}

/**
 * Same-origin/CSRF-safe check for admin mutations.
 *
 * The session cookie is SameSite=Lax, but browser-issued mutations still carry
 * Origin/Sec-Fetch-Site headers. Cross-origin/cross-site requests are rejected;
 * non-browser clients (which send none of these headers) remain compatible with
 * the existing API contract.
 */
export function csrfFailure(request?: Request): NextResponse | null {
  if (!request || !MUTATING_METHODS.has(request.method.toUpperCase())) return null;

  const target = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const allowedHosts = new Set([target.host, forwardedHost].filter((host): host is string => Boolean(host)));
  const expectedProtocol = forwardedProto ?? target.protocol.replace(/:$/, "");
  const deny = () => jsonError("CSRF_FORBIDDEN", "Cross-origin requests are not allowed", 403);

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const parsed = new URL(origin);
      if (!allowedHosts.has(parsed.host) || parsed.protocol.replace(/:$/, "") !== expectedProtocol) {
        return deny();
      }
    } catch {
      return deny();
    }
  }

  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") return deny();

  const referer = request.headers.get("referer");
  if (!origin && referer) {
    try {
      const parsed = new URL(referer);
      if (!allowedHosts.has(parsed.host)) return deny();
    } catch {
      return deny();
    }
  }

  return null;
}

export async function guardUser(): Promise<GuardResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, response: jsonError("UNAUTHORIZED", "Please sign in", 401) };
  }
  return { user, response: null };
}

export async function guardPermission(permission: Permission, request?: Request): Promise<GuardResult> {
  const guard = await guardUser();
  if (guard.response) return guard;
  const csrf = csrfFailure(request);
  if (csrf) return { user: null, response: csrf };
  if (!hasPermission(guard.user.role, permission)) {
    return { user: null, response: jsonError("FORBIDDEN", "You do not have access to this action", 403) };
  }
  return { user: guard.user, response: null };
}

export async function guardAdmin(): Promise<GuardResult> {
  const guard = await guardUser();
  if (guard.response) return guard;
  if (!isAdminRole(guard.user.role)) {
    return { user: null, response: jsonError("FORBIDDEN", "Admin access required", 403) };
  }
  return { user: guard.user, response: null };
}

/** Server-side page guard. Pages catch UNAUTHORIZED/FORBIDDEN and render/redirect accordingly. */
export async function requirePermission(
  permission: Permission,
  client?: PrismaClient,
): Promise<AccountSummary> {
  const user = await getCurrentUser(client);
  if (!user) throw new Error("UNAUTHORIZED");
  if (!hasPermission(user.role, permission)) throw new Error("FORBIDDEN");
  return user;
}

/** Page-level wrapper that maps guard failures to the shared access-denied route. */
export async function requirePagePermission(permission: Permission): Promise<AccountSummary> {
  try {
    return await requirePermission(permission);
  } catch (error) {
    const reason = error instanceof Error && error.message === "UNAUTHORIZED" ? "UNAUTHORIZED" : "FORBIDDEN";
    redirect(`/admin/access-denied?reason=${reason}`);
  }
}
