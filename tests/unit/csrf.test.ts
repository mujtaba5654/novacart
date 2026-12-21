import { describe, expect, it } from "vitest";
import { csrfFailure } from "@/server/guards";

const url = "http://localhost:3000/api/admin/orders/status";
const post = (headers: Record<string, string> = {}, method = "PATCH") =>
  new Request(url, { method, headers });

describe("same-origin/CSRF-safe admin mutation guard", () => {
  it("allows mutations without browser origin headers", () => {
    expect(csrfFailure(post())).toBeNull();
  });

  it("allows same-origin browser mutations", () => {
    expect(csrfFailure(post({ origin: "http://localhost:3000", "sec-fetch-site": "same-origin" }))).toBeNull();
  });

  it("rejects a cross-origin request", async () => {
    const response = csrfFailure(post({ origin: "https://evil.example" }));
    expect(response).not.toBeNull();
    expect(response?.status).toBe(403);
    expect((await response!.json())?.error?.code).toBe("CSRF_FORBIDDEN");
  });

  it("rejects a cross-site fetch even when Origin is absent", () => {
    const response = csrfFailure(post({ "sec-fetch-site": "cross-site" }));
    expect(response?.status).toBe(403);
  });

  it("rejects a cross-domain Referer when Origin is absent", () => {
    const response = csrfFailure(post({ referer: "https://evil.example/form" }));
    expect(response?.status).toBe(403);
  });

  it("does not apply to read requests", () => {
    expect(csrfFailure(post({ origin: "https://evil.example" }, "GET"))).toBeNull();
  });
});
