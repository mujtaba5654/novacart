import type { PrismaClient, User } from "@prisma/client";
import { prisma } from "@/lib/db";

export interface CreateCustomerInput {
  name: string;
  email: string;
  passwordHash: string;
}

export async function findByEmail(email: string, client: PrismaClient = prisma): Promise<User | null> {
  return client.user.findUnique({ where: { email } });
}

export async function createCustomer(input: CreateCustomerInput, client: PrismaClient = prisma): Promise<User> {
  return client.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      role: "CUSTOMER",
    },
  });
}

export async function emailExists(email: string, client: PrismaClient = prisma): Promise<boolean> {
  return (await findByEmail(email, client)) !== null;
}
