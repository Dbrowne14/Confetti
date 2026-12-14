import { useCallback, useState } from "react";
import { RefreshControl } from "react-native";
import { colours } from "@/theme";
import { useData } from "./DataProvider";

// Pull down on a tab to fetch the latest birthdays and circles (e.g. after
// changing them on the web). Each screen shows only its own pull: the data's
// shared `refreshing` flag would also turn on the spinner of tabs the user
// didn't pull, which iOS then shows frozen above their content.
export const usePullToRefresh = () => {
  const { refresh } = useData();
  const [pulling, setPulling] = useState(false);
  const onRefresh = useCallback(async () => {
    setPulling(true);
    try {
      await refresh();
    } finally {
      setPulling(false);
    }
  }, [refresh]);
  return <RefreshControl refreshing={pulling} onRefresh={onRefresh} tintColor={colours.muted} />;
};
