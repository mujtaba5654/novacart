import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { findUnique, tokenRef } = vi.hoisted(() => ({
  findUnique: vi.fn(),
  tokenRef: { value: "" },
}));

vi.mock("next/headers", () => ({
  cookies: () => ({ get: () => ({ value: tokenRef.value }) }),
}));

vi.mock("@/lib/db", () => ({
  prisma: { user: { findUnique } },
}));

import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isAdminRole, normalizeRole, permissionsForRole } from "@/lib/permissions";
import type { Permission } from "@/lib/types";

describe("role normalization and permission matrix", () => {
  it("normalizes legacy and unknown roles safely", () => {
    expect(normalizeRole("ADMIN")).toBe("SUPER_ADMIN");
    expect(normalizeRole("PRODUCT_MANAGER")).toBe("PRODUCT_MANAGER");
    expect(normalizeRole("CUSTOMER")).toBe("CUSTOMER");
    expect(normalizeRole("UNKNOWN")).toBe("CUSTOMER");
    expect(normalizeRole(null)).toBe("CUSTOMER");
  });

  it("treats only normalized admin roles as admin roles", () => {
    expect(isAdminRole("ADMIN")).toBe(true);
    expect(isAdminRole("INVENTORY_MANAGER")).toBe(true);
    expect(isAdminRole("CUSTOMER")).toBe(false);
    expect(isAdminRole("NOT_A_ROLE")).toBe(false);
  });

  it("grants least-privilege permissions per role", () => {
    const matrix: Array<[string, Permission, boolean]> = [
      ["ADMIN", "staff.manage", true],
      ["PRODUCT_MANAGER", "products.manage", true],
      ["PRODUCT_MANAGER", "orders.manage", false],
      ["ORDER_MANAGER", "orders.manage", true],
      ["ORDER_MANAGER", "inventory.manage", false],
      ["INVENTORY_MANAGER", "inventory.manage", true],
      ["INVENTORY_MANAGER", "coupons.manage", false],
      ["CUSTOMER", "dashboard.view", false],
    ];
    for (const [role, permission, expected] of matrix) {
      expect(hasPermission(role, permission)).toBe(expected);
    }
  });

  it("returns a defensive copy of role permissions", () => {
    const first = permissionsForRole("SUPER_ADMIN");
    first.pop();
    expect(permissionsForRole("SUPER_ADMIN")).toContain("staff.manage");
  });
});

describe("inactive account denial", () => {
  beforeEach(() => {
    process.env.SESSION_SECRET = "test-session-secret";
    findUnique.mockReset();
  });

  function tokenFor(userId: string): string {
    const payload = Buffer.from(JSON.stringify({ userId, iat: Date.now() })).toString("base64url");
    const signature = createHmac("sha256", "test-session-secret").update(payload).digest("base64url");
    return `${payload}.${signature}`;
  }

  it("rejects a valid signed session for an inactive account", async () => {
    tokenRef.value = tokenFor("inactive-user");
    findUnique.mockResolvedValue({
      id: "inactive-user",
      name: "Disabled Admin",
      email: "disabled@novacart.local",
      role: "SUPER_ADMIN",
      isActive: false,
    });

    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("accepts an active account and exposes a normalized role", async () => {
    tokenRef.value = tokenFor("active-user");
    findUnique.mockResolvedValue({
      id: "active-user",
      name: "Legacy Admin",
      email: "legacy@novacart.local",
      role: "ADMIN",
      isActive: true,
    });

    const account = await getCurrentUser();
    expect(account).toMatchObject({ id: "active-user", role: "SUPER_ADMIN", isActive: true });
  });
});
