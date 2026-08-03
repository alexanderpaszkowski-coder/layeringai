import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "./theme";

interface PillBadgeProps {
  text: string;
  icon?: keyof typeof Ionicons.glyphMap;
  tint?: string;
}

/**
 * A small rounded pill used for family labels and status badges, such as
 * "Expert approved."
 */
export function PillBadge({ text, icon, tint = theme.accent }: PillBadgeProps) {
  return (
    <View style={[styles.pill, { backgroundColor: `${tint}1F` }]}>
      {icon ? <Ionicons name={icon} size={12} color={tint} style={styles.icon} /> : null}
      <Text style={[styles.text, { color: tint }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: "flex-start",
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
});
