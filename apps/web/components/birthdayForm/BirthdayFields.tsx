"use client";
import { useState } from "react";
import { TextField } from "@/components/ui/TextField";
import { fieldBase } from "@/components/ui/FormSection";
import { getDaysInMonth, monthNames } from "@confetti/core/dates";
import { useBirthdayForm } from "./BirthdayFormProvider";

const days = Array.from({ length: 31 }, (_, index) => index + 1);

export const BirthdayFields = ({
  birthDayDefault,
  birthMonthDefault,
  birthYearDefault,
}: {
  birthDayDefault?: number;
  birthMonthDefault?: number;
  birthYearDefault?: number | null;
}) => {
  const { initialDate } = useBirthdayForm();

  return (
    <div
      className="flex flex-col gap-1.5"
      key={initialDate?.getTime() ?? "no-initial-date"}
    >
      <div className="flex gap-2">
        <DayAndMonth
          initialDay={initialDate?.getDate() ?? birthDayDefault ?? 1}
          initialMonth={
            initialDate ? initialDate.getMonth() + 1 : (birthMonthDefault ?? 1)
          }
        />
        <TextField
          label="Year"
          name="year"
          placeHolder="Year"
          className="w-20"
          defaultValue={birthYearDefault ?? ""}
          maxLength={4}
          inputMode="numeric"
          autoComplete="off"
        />
      </div>
      <p className="text-[11px] text-confetti-muted">
        Year is optional. Add it to see the age they’re turning.
      </p>
    </div>
  );
};

// Day and month selects. Once a month is chosen, days it doesn't have (30
// and 31 February, 31 April) can't be picked, and a picked day that stops
// existing moves to the month's last day. 29 February is always allowed
// (leap-day birthdays), whatever the year.
const DayAndMonth = ({
  initialDay,
  initialMonth,
}: {
  initialDay: number;
  initialMonth: number;
}) => {
  const [day, setDay] = useState(initialDay);
  const [month, setMonth] = useState(initialMonth);
  const maxDay = getDaysInMonth(month);

  const handleMonthChange = (value: number) => {
    setMonth(value);
    setDay((current) => Math.min(current, getDaysInMonth(value)));
  };

  return (
    <>
      <BirthdayField
        label="Day"
        name="day"
        options={days}
        isDisabled={(index) => index + 1 > maxDay}
        value={day}
        onChange={setDay}
        className="w-16"
      />
      <BirthdayField
        label="Month"
        name="month"
        options={monthNames}
        value={month}
        onChange={handleMonthChange}
        className="flex-1"
      />
    </>
  );
};

type BirthdayFieldProps = {
  label: string;
  name: string;
  options: readonly (number | string)[];
  // Selected option, 1-based (option index + 1).
  value: number;
  onChange: (value: number) => void;
  isDisabled?: (index: number) => boolean;
  className?: string;
};

const BirthdayField = ({
  label,
  name,
  options,
  value,
  onChange,
  isDisabled,
  className = "",
}: BirthdayFieldProps) => {
  return (
    <div className={`flex flex-col ${className}`}>
      <label htmlFor={name} className="sr-only">
        {label}
      </label>
      <select
        id={name}
        name={name}
        className={`${fieldBase} h-10 cursor-pointer appearance-none`}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {options.map((option, index) => (
          <option
            key={option}
            value={index + 1}
            disabled={isDisabled?.(index)}
          >
            {option}
          </option>
        ))}
      </select>
    </div>
  );
};
