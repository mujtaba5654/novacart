import { describe, expect, it } from "vitest";
import { toFieldErrors, validateCheckout, validateLogin, validateSignup } from "@/lib/validation";

describe("validation", () => {
  it("accepts valid signup details and rejects weak or duplicate-prone input", () => {
    expect(validateSignup({ name: "Test User", email: "User@Example.COM", password: "password123", confirmPassword: "password123" })).toEqual({
      name: "Test User",
      email: "user@example.com",
      password: "password123",
    });
    expect(() => validateSignup({ name: "A", email: "bad", password: "short", confirmPassword: "nope" })).toThrow();
  });

  it("validates login input", () => {
    expect(validateLogin({ email: "user@example.com", password: "password123" })).toEqual({ email: "user@example.com", password: "password123" });
  });

  it("maps validation errors to field names", () => {
    expect(toFieldErrors(new Error("Enter a valid email address"))).toEqual({ email: "Enter a valid email address" });
  });

  it("rejects empty or invalid checkout submissions", () => {
    expect(() => validateCheckout({})).toThrow("Cart is empty");
    expect(() =>
      validateCheckout({
        items: [{ productId: "p1", quantity: 1 }],
        customer: { name: "Test User", email: "bad", phone: "1234567" },
        delivery: { addressLine1: "1 Main", city: "Town", postalCode: "12345" },
      }),
    ).toThrow("valid email");
  });
});
