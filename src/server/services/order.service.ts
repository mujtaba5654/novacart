import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/db";
import { ServiceError } from "@/lib/service-error";
import { fromCents, toCents } from "@/lib/orders";
import type { CheckoutInput, OrderConfirmation } from "@/lib/types";
import { validateCheckout } from "@/lib/validation";
import { recordOrderPlacementAdjustment } from "./inventory.service";
import { validateAndConsumeCoupon } from "./coupon.service";
import { createOrder, type CreateOrderRecord } from "../repositories/order.repository";
import { findProductsByIds } from "../repositories/product.repository";

function makeOrderRef(): string {
  return `NC-${Date.now().toString(36).toUpperCase()}-${randomBytes(2).toString("hex").toUpperCase()}`;
}

function moneyError(message: string): ServiceError {
  return new ServiceError(message, "VALIDATION_ERROR", 400);
}

export async function placeOrder(rawInput: unknown, userId: string | null): Promise<OrderConfirmation> {
  let input: CheckoutInput;
  try {
    input = validateCheckout(rawInput as Record<string, unknown>);
  } catch (error) {
    throw moneyError(error instanceof Error ? error.message : "Invalid checkout details");
  }

  const requestedIds = input.items.map((item) => item.productId);
  const products = await findProductsByIds(requestedIds);
  const byId = new Map(products.map((product) => [product.id, product]));

  const unavailable = requestedIds.filter((id) => {
    const product = byId.get(id);
    return !product || !product.isAvailable;
  });
  if (unavailable.length > 0) {
    throw new ServiceError("Some products are no longer available", "UNAVAILABLE_PRODUCT", 409, { productIds: unavailable });
  }

  const outOfStock = requestedIds.filter((id) => {
    const product = byId.get(id);
    const quantity = input.items.find((item) => item.productId === id)?.quantity ?? 0;
    return product && product.stockQuantity < quantity;
  });
  if (outOfStock.length > 0) {
    throw new ServiceError("Some products do not have enough stock", "INSUFFICIENT_STOCK", 409, { productIds: outOfStock });
  }

  const stale = requestedIds.filter((id) => {
    const product = byId.get(id);
    const snapshot = input.priceSnapshots?.[id];
    return product && snapshot !== undefined && Math.abs(fromCents(product.priceCents) - snapshot) > 0.001;
  });
  if (stale.length > 0) {
    throw new ServiceError("Product prices changed — please review your cart", "STALE_PRICE", 409, {
      productIds: stale,
      currentPrices: Object.fromEntries(
        stale.map((id) => [id, fromCents(byId.get(id)!.priceCents)]),
      ),
    });
  }

  const lines = input.items.map((item) => {
    const product = byId.get(item.productId)!;
    return {
      productId: product.id,
      productName: product.name,
      unitPriceCents: product.priceCents,
      quantity: item.quantity,
      lineTotalCents: product.priceCents * item.quantity,
    };
  });
  const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const record: CreateOrderRecord = {
    orderRef: makeOrderRef(),
    input,
    userId,
    lines,
    subtotalCents,
    totalCents: subtotalCents,
  };

  const order = await prisma.$transaction(async (tx) => {
    let couponResult: { couponCode: string; discountCents: number } | null = null;
    if (input.couponCode) {
      couponResult = await validateAndConsumeCoupon(input.couponCode, subtotalCents, tx);
    }

    for (const item of input.items) {
      const product = byId.get(item.productId)!;
      const updated = await tx.product.updateMany({
        where: { id: product.id, stockQuantity: { gte: item.quantity } },
        data: { stockQuantity: { decrement: item.quantity } },
      });
      if (updated.count !== 1) {
        throw new ServiceError("Stock changed while placing the order; please review your cart", "INSUFFICIENT_STOCK", 409, {
          productIds: [product.id],
        });
      }
      await recordOrderPlacementAdjustment(product.id, product.stockQuantity, product.stockQuantity - item.quantity, item.quantity, tx);
    }
    return createOrder({
      ...record,
      ...(couponResult
        ? {
            couponCodeSnapshot: couponResult.couponCode,
            couponDiscountCents: couponResult.discountCents,
            totalCents: Math.max(0, subtotalCents - couponResult.discountCents),
          }
        : {}),
    }, tx);
  });
  return {
    orderRef: order.orderRef,
    createdAt: order.createdAt.toISOString(),
    customerName: order.customerName,
    items: order.items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      unitPrice: fromCents(item.unitPriceCents),
      quantity: item.quantity,
      lineTotal: fromCents(item.lineTotalCents),
    })),
    subtotal: fromCents(order.subtotalCents),
    discount: fromCents(order.couponDiscountCents),
    total: fromCents(order.totalCents),
    currency: order.currency,
    status: order.status as OrderConfirmation["status"],
    couponCode: order.couponCodeSnapshot,
  };
}

export { toCents };
