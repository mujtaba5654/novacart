import type { NormalizedRole, Permission, Role } from "./types";

const SUPER_ADMIN_PERMISSIONS: Permission[] = [
  "dashboard.view",
  "products.manage",
  "categories.manage",
  "inventory.manage",
  "orders.manage",
  "customers.view",
  "analytics.view",
  "coupons.manage",
  "reviews.moderate",
  "staff.manage",
];

const PRODUCT_MANAGER_PERMISSIONS: Permission[] = [
  "dashboard.view",
  "products.manage",
  "categories.manage",
  "inventory.manage",
  "analytics.view",
  "reviews.moderate",
];

const ORDER_MANAGER_PERMISSIONS: Permission[] = [
  "dashboard.view",
  "orders.manage",
  "customers.view",
  "analytics.view",
  "coupons.manage",
];

const INVENTORY_MANAGER_PERMISSIONS: Permission[] = [
  "dashboard.view",
  "inventory.manage",
  "analytics.view",
];

const ROLE_PERMISSIONS: Record<NormalizedRole, Permission[]> = {
  SUPER_ADMIN: SUPER_ADMIN_PERMISSIONS,
  PRODUCT_MANAGER: PRODUCT_MANAGER_PERMISSIONS,
  ORDER_MANAGER: ORDER_MANAGER_PERMISSIONS,
  INVENTORY_MANAGER: INVENTORY_MANAGER_PERMISSIONS,
  CUSTOMER: [],
};

const LEGACY_ROLE_MAP: Partial<Record<Role, NormalizedRole>> = {
  ADMIN: "SUPER_ADMIN",
};

export function normalizeRole(role: string | Role | null | undefined): NormalizedRole {
  if (!role) return "CUSTOMER";
  if (role in ROLE_PERMISSIONS) return role as NormalizedRole;
  return LEGACY_ROLE_MAP[role as Role] ?? "CUSTOMER";
}

export function isAdminRole(role: string | Role | null | undefined): boolean {
  return normalizeRole(role) !== "CUSTOMER";
}

export function permissionsForRole(role: string | Role | null | undefined): Permission[] {
  return [...ROLE_PERMISSIONS[normalizeRole(role)]];
}

export function hasPermission(role: string | Role | null | undefined, permission: Permission): boolean {
  return permissionsForRole(role).includes(permission);
}
