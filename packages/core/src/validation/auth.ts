// Pure validation for the auth and account forms: live feedback in the forms
// and the authoritative check on submit (web Server Actions, mobile screens).

export const PASSWORD_MIN_LENGTH = 8;
export const NAME_MAX_LENGTH = 80;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const normaliseEmail = (value: string) => value.trim().toLowerCase();

export const validateEmail = (value: string): string | null => {
  const email = value.trim();
  if (email === "") return "Enter your email address.";
  if (!emailPattern.test(email)) {
    return "Enter a full email address, like name@example.com.";
  }
  return null;
};

export const validateName = (value: string): string | null => {
  const name = value.trim();
  if (name === "") return "Enter your name.";
  if (name.length > NAME_MAX_LENGTH) {
    return `Keep your name under ${NAME_MAX_LENGTH} characters.`;
  }
  return null;
};

export type PasswordRule = {
  id: "length" | "number" | "different";
  label: string;
  met: boolean;
};

// `currentPassword` adds the "different from current" rule (Change password).
export const getPasswordRules = (
  password: string,
  currentPassword?: string,
): PasswordRule[] => {
  const rules: PasswordRule[] = [
    {
      id: "length",
      label: `At least ${PASSWORD_MIN_LENGTH} characters`,
      met: password.length >= PASSWORD_MIN_LENGTH,
    },
    { id: "number", label: "Includes a number", met: /\d/.test(password) },
  ];
  if (currentPassword !== undefined) {
    rules.push({
      id: "different",
      label: "Different from your current password",
      met: password.length > 0 && password !== currentPassword,
    });
  }
  return rules;
};

export const validateNewPassword = (
  password: string,
  currentPassword?: string,
): string | null => {
  if (password === "") return "Enter a password.";
  const unmet = getPasswordRules(password, currentPassword).find(
    (rule) => !rule.met,
  );
  if (!unmet) return null;
  if (unmet.id === "different") {
    return "Choose a password that’s different from your current one.";
  }
  return "Your password needs at least 8 characters and a number.";
};

export const validatePasswordConfirmation = (
  password: string,
  confirmation: string,
): string | null => {
  if (confirmation === "") return "Confirm your new password.";
  if (password !== confirmation) return "Passwords don’t match.";
  return null;
};

// ---- One-time codes ---------------------------------------------------------
// The code in Confetti's verification and reset emails, typed into the app.
// Supabase projects send 6 to 10 digits (configurable), so accept that range.

export const OTP_MIN_LENGTH = 6;
export const OTP_MAX_LENGTH = 10;

// Digits only: people paste codes with spaces or dashes.
export const normaliseOtpCode = (value: string) => value.replace(/\D/g, "");

export const validateOtpCode = (value: string): string | null => {
  const code = normaliseOtpCode(value);
  if (code === "") return "Enter the code from the email.";
  if (code.length < OTP_MIN_LENGTH || code.length > OTP_MAX_LENGTH) {
    return "That code doesn’t look right. Check the email and try again.";
  }
  return null;
};

// Seconds to wait before sending another auth email (Supabase's default
// per-address limit for sign-up and recovery emails).
export const RESEND_COOLDOWN_SECONDS = 60;
