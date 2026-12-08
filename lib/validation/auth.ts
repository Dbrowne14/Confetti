// Pure validation shared by the auth forms (client, for live feedback) and the
// Server Actions (authoritative). No browser or Next.js APIs, so it can move
// to a shared package for the Expo app later.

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

// FormData values are FormDataEntryValue | null; treat anything else as "".
export const readString = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};
