import { router } from "expo-router";
import { ChevronRightIcon } from "@/components/icons/Icons";
import { SheetHeader } from "@/components/navigation/SheetHeader";
import { AppText } from "@/components/ui/AppText";
import { Card, PressableCard } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import { View } from "react-native";
import { colours } from "@/theme";

export default function AccountScreen() {
  return (
    <Screen variant="modal">
      <SheetHeader title="Account" />
      <Card>
        <AppText tone="muted">
          Sign in, your name and time zone, password and account deletion arrive
          with mobile sign-in.
        </AppText>
      </Card>
      {__DEV__ ? (
        <PressableCard onPress={() => router.push("/design")}>
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong">Design preview</AppText>
            <AppText variant="small" tone="muted">
              Components and sample data (development builds only)
            </AppText>
          </View>
          <ChevronRightIcon colour={colours.muted} />
        </PressableCard>
      ) : null}
    </Screen>
  );
}
