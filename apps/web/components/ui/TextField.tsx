import { fieldBase } from "@/components/ui/FormSection";

export const TextField = ({
  label,
  name,
  placeHolder,
  className = "",
  defaultValue,
  maxLength,
  inputMode,
  autoComplete,
}: {
  label: string;
  name: string;
  placeHolder?: string;
  className?: string;
  defaultValue?: string | number | null;
  maxLength?: number;
  inputMode?: "text" | "numeric";
  autoComplete?: string;
}) => {
  return (
    <div className={`flex flex-col ${className}`}>
      {/* The section heading is the visible label; this keeps each input named for screen readers. */}
      <label htmlFor={name} className="sr-only">
        {label}
      </label>
      <input
        type="text"
        id={name}
        name={name}
        placeholder={placeHolder}
        className={`${fieldBase} h-10`}
        defaultValue={defaultValue ?? ""}
        maxLength={maxLength}
        inputMode={inputMode}
        autoComplete={autoComplete}
      />
    </div>
  );
};
