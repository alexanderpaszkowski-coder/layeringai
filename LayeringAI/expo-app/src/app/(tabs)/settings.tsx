import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PillBadge } from "@/components/PillBadge";
import { RoundedCard } from "@/components/RoundedCard";
import { theme } from "@/components/theme";
import { useAppStore } from "@/store/useAppStore";

export default function SettingsScreen() {
  const alwaysUseLightAppearance = useAppStore((state) => state.alwaysUseLightAppearance);
  const setAlwaysUseLightAppearance = useAppStore((state) => state.setAlwaysUseLightAppearance);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <RoundedCard style={styles.card}>
          <Text style={styles.cardTitle}>About</Text>
          <Text style={styles.cardBody}>
            LayeringAI suggests fragrance combinations that layer well together, based on scent
            family and shared notes.
          </Text>
        </RoundedCard>

        <RoundedCard style={styles.card}>
          <Text style={styles.cardTitle}>Appearance</Text>
          <View style={styles.toggleRow}>
            <View style={styles.toggleText}>
              <Text style={styles.toggleTitle}>Always use light appearance</Text>
              <Text style={styles.toggleSubtitle}>
                Keep the soft, light look regardless of system settings.
              </Text>
            </View>
            <Switch
              value={alwaysUseLightAppearance}
              onValueChange={setAlwaysUseLightAppearance}
              trackColor={{ true: theme.accent }}
            />
          </View>
        </RoundedCard>

        <RoundedCard style={styles.card}>
          <View style={styles.roadmapHeader}>
            <Text style={styles.cardTitle}>Roadmap</Text>
            <PillBadge text="Coming soon" icon="sparkles-outline" />
          </View>
          <Text style={styles.cardBody}>
            Scent experts will soon be able to review and approve specific layering combinations,
            shown right alongside each match.
          </Text>
        </RoundedCard>

        <RoundedCard style={styles.card}>
          <Text style={styles.cardTitle}>Data</Text>
          <Text style={styles.cardBody}>
            Fragrance notes are a curated approximation meant for demonstration, not an official
            source from any fragrance house.
          </Text>
        </RoundedCard>

        <RoundedCard style={styles.card}>
          <Text style={styles.cardTitle}>Running in Expo Go</Text>
          <Text style={styles.cardBody}>
            This build runs entirely on your device through Expo Go. Scanning reads a label with
            the camera when possible, and always offers manual search as a fallback.
          </Text>
        </RoundedCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  headerRow: {
    paddingHorizontal: theme.spacing,
    paddingTop: 8,
    paddingBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: theme.textPrimary,
  },
  content: {
    padding: theme.spacing,
    gap: theme.spacing,
  },
  card: {
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  cardBody: {
    fontSize: 14,
    color: theme.textSecondary,
    lineHeight: 20,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  toggleText: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: theme.textPrimary,
  },
  toggleSubtitle: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  roadmapHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
