import { describe, expect, it } from "vitest";
import { assertTransition, makeHistoryEntry, toHistoryDto } from "@/server/services/order-history.service";

describe("order status history", () => {
  it("captures the actor and an explicit timestamp in a history entry", () => {
    const now = new Date("2026-12-19T12:00:00.000Z");
    const entry = makeHistoryEntry({
      orderId: "order-1",
      actorId: "admin-1",
      fromStatus: "PENDING",
      toStatus: "CONFIRMED",
      now,
    });
    expect(entry).toEqual({
      orderId: "order-1",
      actorId: "admin-1",
      fromStatus: "PENDING",
      toStatus: "CONFIRMED",
      createdAt: now,
    });
  });

  it("defaults the timestamp to now when none is supplied", () => {
    const before = Date.now();
    const entry = makeHistoryEntry({
      orderId: "order-1",
      actorId: "admin-1",
      fromStatus: "PENDING",
      toStatus: "CANCELLED",
    });
    expect(entry.createdAt.getTime()).toBeGreaterThanOrEqual(before);
  });

  it("allows only documented transitions", () => {
    expect(() => assertTransition("PENDING", "CONFIRMED")).not.toThrow();
    expect(() => assertTransition("PENDING", "CANCELLED")).not.toThrow();
    expect(() => assertTransition("CONFIRMED", "DELIVERED")).not.toThrow();
    expect(() => assertTransition("PENDING", "DELIVERED")).toThrow();
    expect(() => assertTransition("CANCELLED", "PENDING")).toThrow();
    expect(() => assertTransition("DELIVERED", "CONFIRMED")).toThrow();
  });

  it("maps a stored record to a DTO including the actor name", () => {
    const dto = toHistoryDto({
      id: "history-1",
      actorId: "admin-1",
      fromStatus: "PENDING",
      toStatus: "CONFIRMED",
      createdAt: new Date("2026-12-19T12:00:00.000Z"),
      actor: { name: "NovaCart Order Manager" },
    });
    expect(dto).toEqual({
      id: "history-1",
      fromStatus: "PENDING",
      toStatus: "CONFIRMED",
      actorId: "admin-1",
      actorName: "NovaCart Order Manager",
      createdAt: "2026-12-19T12:00:00.000Z",
    });
  });
});
