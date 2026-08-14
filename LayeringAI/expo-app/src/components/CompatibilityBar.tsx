import { StyleSheet, Text, View } from "react-native";
import { theme } from "./theme";

interface CompatibilityBarProps {
  score: number;
}

/**
 * A minimal horizontal bar that visualizes a 0 to 100 layering
 * compatibility score.
 */
export function CompatibilityBar({ score }: CompatibilityBarProps) {
  const clamped = Math.min(Math.max(score, 0), 100);

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>Compatibility</Text>
        <Text style={styles.value}>{clamped}%</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${clamped}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  value: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.background,
    overflow: "hidden",
  },
  fill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.accent,
  },
});
