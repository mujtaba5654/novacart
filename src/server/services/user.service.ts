import bcrypt from "bcryptjs";
import type { AccountSummary } from "@/lib/types";
import { normalizeRole } from "@/lib/permissions";
import { createCustomer, emailExists, findByEmail } from "@/server/repositories/user.repository";

const SALT_ROUNDS = 10;

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

export type CredentialResult =
  | { status: "OK"; account: AccountSummary }
  | { status: "INVALID" }
  | { status: "INACTIVE" };

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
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

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === "P2002";
}

export async function registerCustomer(input: SignupInput): Promise<AccountSummary> {
  const email = input.email.trim().toLowerCase();
  if (await emailExists(email)) throw new Error("EMAIL_IN_USE");

  const passwordHash = await hashPassword(input.password);
  try {
    const user = await createCustomer({ name: input.name, email, passwordHash });
    return toAccount(user);
  } catch (error) {
    if (isUniqueViolation(error)) throw new Error("EMAIL_IN_USE");
    throw error;
  }
}

export async function verifyCredentialsWithStatus(email: string, password: string): Promise<CredentialResult> {
  const user = await findByEmail(email.trim().toLowerCase());
  if (!user) return { status: "INVALID" };
  if (!(await verifyPassword(password, user.passwordHash))) return { status: "INVALID" };
  if (!user.isActive) return { status: "INACTIVE" };
  return { status: "OK", account: toAccount(user) };
}

export async function verifyCredentials(email: string, password: string): Promise<AccountSummary | null> {
  const result = await verifyCredentialsWithStatus(email, password);
  return result.status === "OK" ? result.account : null;
}

export const createUser = registerCustomer;
export const authenticateUser = verifyCredentials;
