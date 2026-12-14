import { StyleSheet, View } from "react-native";
import { Link } from "expo-router";
import { getAccountInitials } from "@confetti/core/account";
import { useAuth } from "@/auth/AuthProvider";
import { ConfettiBrand } from "@/components/brand/ConfettiBrand";
import { AppText } from "@/components/ui/AppText";
import { Avatar } from "@/components/ui/Avatar";
import { IconButton } from "@/components/ui/IconButton";
import { space } from "@/theme";

export const HEADER_HEIGHT = 56;

// One 56pt row at the top of each main tab: the page title (or, on
// Calendar, the Confetti wordmark) on the left, the account avatar on the
// right. `accessory` adds a button before the avatar (Upcoming's search).
export const TabHeader = ({
  title,
  subtitle,
  accessory,
}: {
  title?: string;
  subtitle?: string;
  accessory?: React.ReactNode;
}) => {
  const { session, profile } = useAuth();
  const initials = getAccountInitials(profile?.displayName ?? null, session?.user.email ?? "");
  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        {title ? (
          <AppText variant="display" accessibilityRole="header" numberOfLines={1} style={styles.title}>
            {title}
          </AppText>
        ) : (
          <ConfettiBrand />
        )}
        <View style={styles.actions}>
          {accessory}
          <Link href="/account" asChild>
            <IconButton accessibilityLabel="Account" variant="plain">
              <Avatar initials={initials} size={40} />
            </IconButton>
          </Link>
        </View>
      </View>
      {subtitle ? (
        <AppText variant="body" tone="muted">
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { gap: space.xs },
  row: {
    height: HEADER_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
  },
  title: { flexShrink: 1 },
  actions: { flexDirection: "row", alignItems: "center", gap: space.xs },
});
