import { Redirect } from "expo-router";
import { View } from "react-native";
import { theme } from "@/components/theme";
import { useAppStore } from "@/store/useAppStore";

/**
 * A tiny gate screen: waits for the persisted store to load, then routes to
 * onboarding or straight into the tabs. Uses a declarative Redirect (rather
 * than an imperative router.replace in a useEffect) so it can't fire before
 * the root navigator has finished mounting.
 */
export default function Index() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const hasCompletedOnboarding = useAppStore((state) => state.hasCompletedOnboarding);

  if (!hasHydrated) {
    return <View style={{ flex: 1, backgroundColor: theme.background }} />;
  }

  return <Redirect href={hasCompletedOnboarding ? "/(tabs)" : "/onboarding"} />;
}
