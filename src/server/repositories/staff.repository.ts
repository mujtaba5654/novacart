import type { PrismaClient, User } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function findStaff(client: PrismaClient = prisma): Promise<User[]> {
  return client.user.findMany({
    where: { role: { not: "CUSTOMER" } },
    orderBy: { createdAt: "asc" },
  });
}

export async function findUserById(id: string, client: PrismaClient = prisma): Promise<User | null> {
  return client.user.findUnique({ where: { id } });
}

export async function updateUserRole(id: string, role: string, client: PrismaClient = prisma): Promise<User> {
  return client.user.update({ where: { id }, data: { role } });
}

export async function updateUserActive(id: string, isActive: boolean, client: PrismaClient = prisma): Promise<User> {
  return client.user.update({ where: { id }, data: { isActive } });
}

export async function countActiveSuperAdmins(
  client: PrismaClient = prisma,
  excludeId?: string,
): Promise<number> {
  return client.user.count({
    where: {
      isActive: true,
      OR: [{ role: "SUPER_ADMIN" }, { role: "ADMIN" }],
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
}
