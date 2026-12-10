import { RefreshControl } from "react-native";
import { colours } from "@/theme";
import { useData } from "./DataProvider";

// Pull down on a tab to fetch the latest birthdays and circles (e.g. after
// changing them on the web).
export const usePullToRefresh = () => {
  const { refreshing, refresh } = useData();
  return <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colours.muted} />;
};
