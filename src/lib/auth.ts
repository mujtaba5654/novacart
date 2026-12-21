import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { PrismaClient } from "@prisma/client";
import { normalizeRole, isAdminRole } from "./permissions";
import { prisma } from "./db";
import type { AccountSummary } from "./types";

export const SESSION_COOKIE = "novacart_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value) throw new Error("SESSION_SECRET is not configured");
  return value;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function toAccount(user: {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}): AccountSummary {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: normalizeRole(user.role),
    isActive: user.isActive,
  };
}

export function createSessionCookie(userId: string): void {
  const payload = Buffer.from(JSON.stringify({ userId, iat: Date.now() })).toString("base64url");
  cookies().set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export function clearSessionCookie(): void {
  cookies().delete(SESSION_COOKIE);
}

export async function getCurrentUser(client: PrismaClient = prisma): Promise<AccountSummary | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { userId?: string };
    if (!decoded.userId) return null;
    const user = await client.user.findUnique({ where: { id: decoded.userId } });
    if (!user || !user.isActive) return null;
    return toAccount(user);
  } catch {
    return null;
  }
}

export async function requireUser(client: PrismaClient = prisma): Promise<AccountSummary> {
  const user = await getCurrentUser(client);
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin(client: PrismaClient = prisma): Promise<AccountSummary> {
  const user = await requireUser(client);
  if (!isAdminRole(user.role)) throw new Error("FORBIDDEN");
  return user;
}
