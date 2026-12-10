"use client";

import { InputHTMLAttributes, useState } from "react";
import { authInput } from "./authStyles";

type PasswordInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "className"
> & { id: string };

// "Show" / "Hide" text toggle inside the field (secureTextEntry on native).
export const PasswordInput = (props: PasswordInputProps) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={isVisible ? "text" : "password"}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className={`${authInput} pr-18`}
      />
      <button
        type="button"
        onClick={() => setIsVisible((visible) => !visible)}
        aria-controls={props.id}
        aria-pressed={isVisible}
        aria-label={isVisible ? "Hide password" : "Show password"}
        disabled={props.disabled}
        className="absolute inset-y-0 right-1 my-auto flex h-11 min-w-14 cursor-pointer items-center justify-center rounded-[10px] px-3 text-[13.5px] font-bold text-confetti-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-confetti-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isVisible ? "Hide" : "Show"}
      </button>
    </div>
  );
};
