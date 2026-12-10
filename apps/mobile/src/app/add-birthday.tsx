import { useLocalSearchParams } from "expo-router";
import { BirthdayForm } from "@/components/birthday/BirthdayForm";

// Params from where it was opened: a calendar day, or a circle.
const toNumber = (value: string | undefined) => {
  const number = Number(value);
  return value && Number.isInteger(number) ? number : null;
};

export default function AddBirthdayScreen() {
  const params = useLocalSearchParams<{ day?: string; month?: string; circleId?: string }>();
  return (
    <BirthdayForm
      defaults={{
        day: toNumber(params.day),
        month: toNumber(params.month),
        circleId: toNumber(params.circleId),
      }}
    />
  );
}
