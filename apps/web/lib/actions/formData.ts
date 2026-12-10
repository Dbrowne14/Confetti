// FormData values are FormDataEntryValue | null; treat anything else as "".
export const readString = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};
