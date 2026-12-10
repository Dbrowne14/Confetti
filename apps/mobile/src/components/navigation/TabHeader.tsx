import { StyleSheet, View } from "react-native";
import { Link } from "expo-router";
import { ConfettiBrand } from "@/components/brand/ConfettiBrand";
import { getAccountInitials } from "@confetti/core/account";
import { useAuth } from "@/auth/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/IconButton";
import { AppText } from "@/components/ui/AppText";
import { space } from "@/theme";

// Top of each main tab: wordmark and account button, then the page title.
// Calendar (home) shows the large wordmark as its title instead.
export const TabHeader = ({ title, subtitle }: { title?: string; subtitle?: string }) => {
  const { session, profile } = useAuth();
  const initials = getAccountInitials(profile?.displayName ?? null, session?.user.email ?? "");
  return (
  <View style={styles.wrapper}>
    <View style={styles.row}>
      <ConfettiBrand size={title ? "default" : "large"} />
      <Link href="/account" asChild>
        <IconButton accessibilityLabel="Account" variant="plain">
          <Avatar initials={initials} />
        </IconButton>
      </Link>
    </View>
    {title ? (
      <AppText variant="display" accessibilityRole="header">
        {title}
      </AppText>
    ) : null}
    {subtitle ? (
      <AppText variant="body" tone="muted">
        {subtitle}
      </AppText>
    ) : null}
  </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { gap: space.md },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
