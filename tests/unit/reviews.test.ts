import { describe, expect, it } from "vitest";
import { normalizeReviewStatus, reviewIsPublic } from "@/server/services/review.service";
import { validateReviewModeration, validateReviewSubmission } from "@/lib/validation";

describe("product reviews", () => {
  it("accepts valid submissions and rejects invalid ones", () => {
    expect(validateReviewSubmission({ reviewerName: "A Customer", rating: 5, comment: "Excellent product, arrived quickly." })).toMatchObject({ rating: 5 });
    expect(() => validateReviewSubmission({ rating: 0, comment: "Too short" })).toThrow(/rating/i);
    expect(() => validateReviewSubmission({ rating: 5, comment: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" })).toThrow(/repeated/i);
  });

  it("only accepts moderation transitions to approved or rejected", () => {
    expect(validateReviewModeration({ status: "APPROVED" })).toBe("APPROVED");
    expect(validateReviewModeration({ status: "REJECTED" })).toBe("REJECTED");
    expect(() => validateReviewModeration({ status: "PENDING" })).toThrow(/APPROVED or REJECTED/i);
  });

  it("only exposes approved reviews publicly", () => {
    expect(reviewIsPublic("APPROVED")).toBe(true);
    expect(reviewIsPublic("PENDING")).toBe(false);
    expect(reviewIsPublic("REJECTED")).toBe(false);
    expect(normalizeReviewStatus("unknown")).toBe("PENDING");
  });
});
