import { describe, expect, it } from "vitest";
import {
  APP_EMAIL_LINK_PATH,
  getEmailLinkOutcome,
  isRecoveryLink,
  parseEmailLink,
} from "../src/emailLinks";

const params = (query: string) => {
  const entries = new Map(
    query.split("&").filter(Boolean).map((pair) => pair.split("=") as [string, string]),
  );
  return { get: (name: string) => entries.get(name) ?? null };
};

describe("parseEmailLink", () => {
  it("reads the token and a type we send", () => {
    expect(parseEmailLink(params("token_hash=abc&type=recovery"))).toEqual({
      tokenHash: "abc",
      type: "recovery",
    });
    for (const type of ["signup", "email", "magiclink"]) {
      expect(parseEmailLink(params(`token_hash=abc&type=${type}`))?.type).toBe(type);
    }
  });

  it("refuses a missing token, a missing type or a type we don't send", () => {
    expect(parseEmailLink(params("type=email"))).toBeNull();
    expect(parseEmailLink(params("token_hash=abc"))).toBeNull();
    expect(parseEmailLink(params("token_hash=abc&type=invite"))).toBeNull();
    expect(parseEmailLink(params("token_hash=&type=email"))).toBeNull();
  });
});

describe("getEmailLinkOutcome", () => {
  it("sends verified links to the place their type decides", () => {
    expect(getEmailLinkOutcome("signup", true)).toBe("verified");
    expect(getEmailLinkOutcome("email", true)).toBe("verified");
    expect(getEmailLinkOutcome("recovery", true)).toBe("choose-password");
    expect(getEmailLinkOutcome("magiclink", true)).toBe("signed-in");
  });

  it("treats failed reset links apart from other failed links", () => {
    expect(getEmailLinkOutcome("recovery", false)).toBe("reset-expired");
    expect(getEmailLinkOutcome("email", false)).toBe("link-invalid");
    expect(getEmailLinkOutcome(null, false)).toBe("link-invalid");
    // A reset link with its token missing still reads as an expired reset.
    expect(getEmailLinkOutcome(null, false, isRecoveryLink(params("type=recovery")))).toBe(
      "reset-expired",
    );
  });

  it("never treats an unverified link as verified", () => {
    expect(getEmailLinkOutcome(null, true)).toBe("link-invalid");
  });
});

it("the app's link path is /auth/open", () => {
  expect(APP_EMAIL_LINK_PATH).toBe("/auth/open");
});
