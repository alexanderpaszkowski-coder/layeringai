import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { theme } from "@/components/theme";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ contentStyle: { backgroundColor: theme.background } }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="fragrance/[id]"
          options={{
            title: "",
            headerBackTitle: "Back",
            headerTintColor: theme.accent,
            headerStyle: { backgroundColor: theme.background },
          }}
        />
        <Stack.Screen
          name="scan"
          options={{
            presentation: "fullScreenModal",
            headerShown: false,
            animation: "slide_from_bottom",
          }}
        />
      </Stack>
    </>
  );
}
