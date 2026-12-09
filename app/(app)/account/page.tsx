import { AccountSettings } from "@/components/account/AccountSettings";
import { getAccountDetails } from "@/lib/fetches/getAccount";
import { isAccountDeletionEnabled } from "@/lib/auth/features";
import { formatTimeZoneLabel, getTimeZoneGroups } from "@/lib/utils/timeZoneUtils";

export default async function AccountPage() {
  const account = await getAccountDetails();
  // Labels include the current GMT offset, so they're built once per request
  // on the server and passed down (no client/server clock mismatch).
  const now = new Date();

  return (
    <AccountSettings
      email={account.email}
      emailVerified={account.emailVerified}
      displayName={account.displayName}
      timeZone={account.timeZone}
      timeZoneLabel={formatTimeZoneLabel(account.timeZone, now)}
      timeZoneGroups={getTimeZoneGroups(now, [account.timeZone])}
      birthdayCount={account.birthdayCount}
      circleCount={account.circleCount}
      deletionEnabled={isAccountDeletionEnabled()}
    />
  );
}
