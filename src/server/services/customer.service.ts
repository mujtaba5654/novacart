import { fromCents } from "@/lib/orders";
import { ServiceError } from "@/lib/service-error";
import type { CustomerDetail, CustomerSummary, OrderStatus, Paginated } from "@/lib/types";
import { validateDateRange, validatePagination, validateSearchText } from "@/lib/validation";
import { findCustomerById, findCustomers } from "../repositories/customer.repository";

function statusOf(value: string): OrderStatus {
  return value === "PENDING" || value === "CONFIRMED" || value === "DELIVERED" || value === "CANCELLED"
    ? value
    : "PENDING";
}

export interface CustomerListInput {
  q?: unknown;
  from?: unknown;
  to?: unknown;
  page?: unknown;
  pageSize?: unknown;
}

export async function listCustomers(input: CustomerListInput = {}): Promise<Paginated<CustomerSummary>> {
  const q = validateSearchText(input.q, "Search", 100);
  const dates = validateDateRange(input.from, input.to);
  const { page, pageSize } = validatePagination({ page: input.page ?? 1, pageSize: input.pageSize ?? 20 });
  const [rows, total] = await findCustomers({ q, ...dates, page, pageSize });

  const items: CustomerSummary[] = rows.map((row) => {
    const totalSpentCents = row.orders
      .filter((order) => order.status !== "CANCELLED")
      .reduce((sum, order) => sum + order.totalCents, 0);
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      createdAt: row.createdAt.toISOString(),
      orderCount: row._count.orders,
      totalSpent: fromCents(totalSpentCents),
    };
  });

  return {
    items,
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getCustomerDetail(id: string): Promise<CustomerDetail> {
  const customer = await findCustomerById(id);
  if (!customer || customer.role !== "CUSTOMER") {
    throw new ServiceError("Customer not found", "NOT_FOUND", 404);
  }

  const totalSpentCents = customer.orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((sum, order) => sum + order.totalCents, 0);

  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    isActive: customer.isActive,
    createdAt: customer.createdAt.toISOString(),
    orderCount: customer.orders.length,
    totalSpent: fromCents(totalSpentCents),
    orders: customer.orders.map((order) => ({
      id: order.id,
      orderRef: order.orderRef,
      createdAt: order.createdAt.toISOString(),
      total: fromCents(order.totalCents),
      status: statusOf(order.status),
    })),
  };
}
