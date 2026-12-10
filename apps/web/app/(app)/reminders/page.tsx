import { Reminders } from "@/components/reminders/Reminders";
import { getReminderSettings } from "@/lib/fetches/getReminderSettings";

const page = async () => {
  const settings = await getReminderSettings();
  return (
    <main className="mx-auto w-full max-w-280 px-4 py-6 sm:px-6 lg:py-8">
      <Reminders initialSettings={settings} />
    </main>
  );
};

export default page;
