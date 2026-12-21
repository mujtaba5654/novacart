import type { StaffDto } from "@/lib/types";
import { normalizeRole } from "@/lib/permissions";
import { validateStaffRole } from "@/lib/validation";
import {
  countActiveSuperAdmins,
  findStaff,
  findUserById,
  updateUserActive,
  updateUserRole,
} from "@/server/repositories/staff.repository";

type StaffErrorCode = "NOT_FOUND" | "VALIDATION_ERROR" | "LAST_SUPER_ADMIN";

export class StaffError extends Error {
  readonly code: StaffErrorCode;
  readonly status: number;

  constructor(code: StaffErrorCode, message: string) {
    super(message);
    this.name = "StaffError";
    this.code = code;
    this.status = code === "NOT_FOUND" ? 404 : code === "LAST_SUPER_ADMIN" ? 409 : 400;
  }
}

function toDto(user: {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
}): StaffDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: normalizeRole(user.role),
    isActive: user.isActive,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function listStaff(): Promise<StaffDto[]> {
  const users = await findStaff();
  return users.map(toDto);
}

export async function changeStaffRole(id: string, rawRole: unknown): Promise<StaffDto> {
  let role: ReturnType<typeof validateStaffRole>;
  try {
    role = validateStaffRole(rawRole);
  } catch (error) {
    throw new StaffError("VALIDATION_ERROR", error instanceof Error ? error.message : "Invalid role");
  }

  const user = await findUserById(id);
  if (!user) throw new StaffError("NOT_FOUND", "Staff account not found");

  if (
    normalizeRole(user.role) === "SUPER_ADMIN" &&
    user.isActive &&
    role !== "SUPER_ADMIN" &&
    (await countActiveSuperAdmins(undefined, id)) === 0
  ) {
    throw new StaffError("LAST_SUPER_ADMIN", "The last active Super Admin cannot be demoted");
  }

  return toDto(await updateUserRole(id, role));
}

export async function changeStaffStatus(id: string, isActive: boolean): Promise<StaffDto> {
  const user = await findUserById(id);
  if (!user) throw new StaffError("NOT_FOUND", "Staff account not found");

  if (
    user.isActive &&
    !isActive &&
    normalizeRole(user.role) === "SUPER_ADMIN" &&
    (await countActiveSuperAdmins(undefined, id)) === 0
  ) {
    throw new StaffError("LAST_SUPER_ADMIN", "The last active Super Admin cannot be deactivated");
  }

  return toDto(await updateUserActive(id, isActive));
}
