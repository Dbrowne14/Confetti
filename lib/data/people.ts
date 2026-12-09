// A birthday record, as the app uses it (camelCase view of public.people).
export type Person = {
  id: number;
  firstName: string;
  surname: string | null;
  birthMonth: number; // 1–12 (January = 1), unlike Date#getMonth()
  birthDay: number;
  birthYear: number | null; // null when the year is unknown
  circleId: number | null;
  giftNotes: string | null;
};
