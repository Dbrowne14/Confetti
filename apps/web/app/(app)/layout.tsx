import { Header } from "@/components/layout/Header";
import { BirthdayFormProvider } from "@/components/birthdayForm/BirthdayFormProvider";
import { BirthdayFormModal } from "@/components/birthdayForm/BirthdayFormModal";
import { getCircles } from "@/lib/fetches/getCircles";
import { ProfileProvider } from "@/components/profile/ProfileProvider";
import { Profile } from "@/components/profile/Profile";
import { getReminderSettings } from "@/lib/fetches/getReminderSettings";
import { getPeople } from "@/lib/fetches/getPeople";
import { getAccountSummary } from "@/lib/fetches/getAccount";
import { getAccountInitials } from "@confetti/core/account";
import { TodayProvider } from "@/components/layout/TodayProvider";
import { getIsoDateInTimeZone } from "@confetti/core/dates";
import { OwnBirthdayProvider } from "@/components/ownBirthday/OwnBirthdayProvider";

// Shell for the signed-in app: header, nav and the overlays every page can
// open. Routes outside this group (e.g. /login) render without any of it.
export default async function AppLayout({ children }: LayoutProps<"/">) {
  // Redirects to /login when there's no verified session.
  const account = await getAccountSummary();

  const [circles, people, reminderSettings] = await Promise.all([
    getCircles(),
    getPeople(),
    getReminderSettings(),
  ]);
  // The calendar date in the user's saved time zone; see TodayProvider.
  const today = getIsoDateInTimeZone(account.timeZone, new Date());

  return (
    // Below lg the nav floats over the bottom of the page; the bottom
    // padding keeps the end of every page clear of it.
    <div className="flex flex-1 flex-col pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0">
      <TodayProvider today={today}>
      <OwnBirthdayProvider birthday={account.ownBirthday} displayName={account.displayName}>
      <BirthdayFormProvider>
        <ProfileProvider>
          <Header
            initials={getAccountInitials(account.displayName, account.email)}
          />
          <BirthdayFormModal circles={circles} people={people} />
          <Profile circles={circles} people={people} schedule={reminderSettings.schedule} />
          {children}
        </ProfileProvider>
      </BirthdayFormProvider>
      </OwnBirthdayProvider>
      </TodayProvider>
    </div>
  );
}
