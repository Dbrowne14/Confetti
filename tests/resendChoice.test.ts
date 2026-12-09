import { describe, expect, it } from "vitest";
import { chooseResendEmail, isUuid } from "@/lib/auth/resendChoice";

describe("chooseResendEmail", () => {
  const email = "sam@example.com";

  it("sends the existing-account email when the saved ID doesn't exist", () => {
    expect(chooseResendEmail({ status: "not_found" }, email)).toBe("existing-account");
  });

  it("sends the verification email to an unverified account", () => {
    expect(
      chooseResendEmail({ status: "found", email, confirmed: false }, email),
    ).toBe("verification");
  });

  it("sends a login link once the account has been verified", () => {
    expect(
      chooseResendEmail(
        { status: "found", email: "Sam@Example.com", confirmed: true },
        email,
      ),
    ).toBe("existing-account");
  });

  it("falls back to verification when the ID belongs to another address", () => {
    expect(
      chooseResendEmail(
        { status: "found", email: "other@example.com", confirmed: true },
        email,
      ),
    ).toBe("verification");
  });

  it("falls back to verification when the lookup can't run", () => {
    expect(chooseResendEmail({ status: "unknown" }, email)).toBe("verification");
  });
});

describe("isUuid", () => {
  it("accepts a UUID and rejects anything else", () => {
    expect(isUuid("3f2b8c1e-9d4a-4b7e-8f21-0c5d6e7a8b9c")).toBe(true);
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid(undefined)).toBe(false);
    expect(isUuid("3f2b8c1e-9d4a-4b7e-8f21-0c5d6e7a8b9c/../x")).toBe(false);
  });
});
