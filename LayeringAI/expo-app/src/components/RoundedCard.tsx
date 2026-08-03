import type { PropsWithChildren } from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { theme } from "./theme";

interface RoundedCardProps extends PropsWithChildren {
  padding?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * The single reusable building block behind almost every screen: a soft,
 * rounded-corner square with generous padding and a very light shadow.
 */
export function RoundedCard({ padding = theme.spacing, style, children }: RoundedCardProps) {
  return <View style={[styles.card, { padding }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.cardBackground,
    borderRadius: theme.cornerRadius,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 8 },
      },
      android: {
        elevation: 3,
      },
      default: {},
    }),
  },
});
