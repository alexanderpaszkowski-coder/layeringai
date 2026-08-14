import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CompatibilityBar } from "@/components/CompatibilityBar";
import { PillBadge } from "@/components/PillBadge";
import { RoundedCard } from "@/components/RoundedCard";
import { theme } from "@/components/theme";
import { allFragrances, fragranceById } from "@/core/catalog/fragranceRepository";
import { layeringSuggestions } from "@/core/layeringEngine";
import { fragranceDisplayTitle } from "@/core/types";
import { useAppStore } from "@/store/useAppStore";

export default function HomeScreen() {
  const ownedIds = useAppStore((state) => state.ownedFragranceIds);

  const ownedFragrances = useMemo(
    () => ownedIds.map((id) => fragranceById(id)).filter((f): f is NonNullable<typeof f> => Boolean(f)),
    [ownedIds]
  );

  const todaysPairing = useMemo(() => {
    const base = ownedFragrances[0];
    if (!base) return null;
    const suggestion = layeringSuggestions(base, allFragrances, 1)[0];
    if (!suggestion) return null;
    return { base, suggestion };
  }, [ownedFragrances]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.appName}>LayeringAI</Text>
          <Text style={styles.tagline}>Find your next layer.</Text>
        </View>

        <TouchableOpacity activeOpacity={0.85} onPress={() => router.push("/scan")}>
          <RoundedCard style={styles.actionCard}>
            <ActionRow
              icon="camera-outline"
              title="Scan a fragrance"
              subtitle="Point your camera at a bottle or label."
            />
          </RoundedCard>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.85} onPress={() => router.push("/(tabs)/collection")}>
          <RoundedCard style={styles.actionCard}>
            <ActionRow
              icon="albums-outline"
              title="My collection"
              subtitle={
                ownedFragrances.length === 0
                  ? "Nothing saved yet."
                  : `${ownedFragrances.length} fragrance${ownedFragrances.length === 1 ? "" : "s"} saved.`
              }
            />
          </RoundedCard>
        </TouchableOpacity>

        {todaysPairing ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => router.push(`/fragrance/${todaysPairing.base.id}`)}
          >
            <RoundedCard style={styles.pairingCard}>
              <View style={styles.pairingHeader}>
                <Text style={styles.cardTitle}>Today's pairing</Text>
                {todaysPairing.suggestion.expertApproved ? (
                  <PillBadge text="Expert approved" icon="checkmark-done-outline" />
                ) : null}
              </View>
              <Text style={styles.pairingNames}>
                {fragranceDisplayTitle(todaysPairing.base)} with{" "}
                {fragranceDisplayTitle(todaysPairing.suggestion.fragrance)}
              </Text>
              <Text style={styles.pairingRationale}>{todaysPairing.suggestion.rationale}</Text>
              <CompatibilityBar score={todaysPairing.suggestion.score} />
            </RoundedCard>
          </TouchableOpacity>
        ) : (
          <RoundedCard style={styles.pairingCard}>
            <Text style={styles.cardTitle}>Today's pairing</Text>
            <Text style={styles.pairingRationale}>
              Add a fragrance to your collection to see a suggestion here.
            </Text>
          </RoundedCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionRow({
  icon,
  title,
  subtitle,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.actionRow}>
      <View style={styles.actionIconWrapper}>
        <Ionicons name={icon} size={26} color={theme.accent} />
      </View>
      <View style={styles.actionTextWrapper}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  scrollContent: {
    padding: theme.spacing,
    gap: theme.spacing,
  },
  header: {
    marginBottom: 4,
  },
  appName: {
    fontSize: 32,
    fontWeight: "700",
    color: theme.textPrimary,
  },
  tagline: {
    fontSize: 15,
    color: theme.textSecondary,
    marginTop: 2,
  },
  actionCard: {},
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  actionIconWrapper: {
    width: 40,
    alignItems: "center",
  },
  actionTextWrapper: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  actionSubtitle: {
    fontSize: 13,
    color: theme.textSecondary,
    marginTop: 2,
  },
  pairingCard: {
    gap: 10,
  },
  pairingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  pairingNames: {
    fontSize: 14,
    fontWeight: "500",
    color: theme.textPrimary,
  },
  pairingRationale: {
    fontSize: 13,
    color: theme.textSecondary,
  },
});
