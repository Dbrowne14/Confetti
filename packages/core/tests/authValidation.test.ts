import { describe, expect, it } from "vitest";
import {
  getPasswordRules,
  normaliseEmail,
  validateEmail,
  validateName,
  validateNewPassword,
  validatePasswordConfirmation,
  normaliseOtpCode,
  validateOtpCode,
} from "../src/validation/auth";

describe("validateEmail", () => {
  it("accepts a normal address, ignoring surrounding spaces", () => {
    expect(validateEmail(" nicole@example.com ")).toBeNull();
  });
  it("asks for an address when empty", () => {
    expect(validateEmail("   ")).toBe("Enter your email address.");
  });
  it.each(["nicole@example", "nicole.example.com", "a b@example.com", "@x.io"])(
    "rejects %s",
    (value) => {
      expect(validateEmail(value)).toBe(
        "Enter a full email address, like name@example.com.",
      );
    },
  );
  it("normalises case and whitespace", () => {
    expect(normaliseEmail("  Nicole@Example.COM ")).toBe("nicole@example.com");
  });
});

describe("validateName", () => {
  it("requires a non-blank name", () => {
    expect(validateName("  ")).toBe("Enter your name.");
    expect(validateName("Nicole")).toBeNull();
  });
  it("caps the length at 80", () => {
    expect(validateName("a".repeat(80))).toBeNull();
    expect(validateName("a".repeat(81))).not.toBeNull();
  });
});

describe("password rules", () => {
  it("tracks length and number", () => {
    const rules = getPasswordRules("abcdefg1");
    expect(rules.map((r) => r.met)).toEqual([true, true]);
    expect(getPasswordRules("abc").map((r) => r.met)).toEqual([false, false]);
  });
  it("adds the different-from-current rule only when a current password is given", () => {
    expect(getPasswordRules("birthdays26")).toHaveLength(2);
    const rules = getPasswordRules("birthdays26", "birthdays26");
    expect(rules).toHaveLength(3);
    expect(rules[2]).toMatchObject({ id: "different", met: false });
  });
  it("does not mark 'different' as met for an empty password", () => {
    expect(getPasswordRules("", "old")[2].met).toBe(false);
  });
  it("validateNewPassword explains the first unmet rule", () => {
    expect(validateNewPassword("")).toBe("Enter a password.");
    expect(validateNewPassword("short1")).toMatch(/8 characters/);
    expect(validateNewPassword("longenough")).toMatch(/a number/);
    expect(validateNewPassword("birthdays26", "birthdays26")).toMatch(
      /different/,
    );
    expect(validateNewPassword("birthdays27", "birthdays26")).toBeNull();
  });
});

describe("validatePasswordConfirmation", () => {
  it("requires a matching confirmation", () => {
    expect(validatePasswordConfirmation("abc12345", "")).toBe(
      "Confirm your new password.",
    );
    expect(validatePasswordConfirmation("abc12345", "abc1234")).toBe(
      "Passwords don’t match.",
    );
    expect(validatePasswordConfirmation("abc12345", "abc12345")).toBeNull();
  });
});

describe("one-time codes", () => {
  it("accepts 6 to 10 digits, ignoring spaces and dashes", () => {
    expect(validateOtpCode("123 456")).toBeNull();
    expect(validateOtpCode("1234-5678")).toBeNull();
    expect(normaliseOtpCode(" 12-34 56 ")).toBe("123456");
  });
  it("explains empty and wrong-length codes", () => {
    expect(validateOtpCode("  ")).toBe("Enter the code from the email.");
    expect(validateOtpCode("12345")).toMatch(/doesn’t look right/);
    expect(validateOtpCode("12345678901")).toMatch(/doesn’t look right/);
  });
});
