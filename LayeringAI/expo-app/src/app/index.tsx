import { router } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { theme } from "@/components/theme";
import { useAppStore } from "@/store/useAppStore";

/**
 * A tiny gate screen: waits for the persisted store to load, then routes to
 * onboarding or straight into the tabs.
 */
export default function Index() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const hasCompletedOnboarding = useAppStore((state) => state.hasCompletedOnboarding);

  useEffect(() => {
    if (!hasHydrated) return;
    router.replace(hasCompletedOnboarding ? "/(tabs)" : "/onboarding");
  }, [hasHydrated, hasCompletedOnboarding]);

  return <View style={{ flex: 1, backgroundColor: theme.background }} />;
}
