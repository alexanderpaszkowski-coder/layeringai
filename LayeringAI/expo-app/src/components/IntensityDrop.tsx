import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";
import { theme } from "./theme";
import type { IntensityLevel } from "@/core/types";

interface IntensityDropProps {
  level: IntensityLevel;
  size?: number;
  color?: string;
}

/**
 * A single water-drop glyph that fills from the bottom in thirds to show
 * how strong a fragrance wears, replacing what used to be a purely
 * decorative icon. An outline drop sits underneath as a track, and a
 * clipped, filled drop rises up over it proportional to the intensity
 * level (1 of 3, 2 of 3, or completely full).
 */
export function IntensityDrop({ level, size = 22, color = theme.accent }: IntensityDropProps) {
  const fillRatio = level / 3;

  return (
    <View style={{ width: size, height: size }}>
      <Ionicons name="water-outline" size={size} color={color} style={{ position: "absolute", opacity: 0.35 }} />
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: size,
          height: size * fillRatio,
          overflow: "hidden",
        }}
      >
        <Ionicons name="water" size={size} color={color} style={{ position: "absolute", bottom: 0 }} />
      </View>
    </View>
  );
}
