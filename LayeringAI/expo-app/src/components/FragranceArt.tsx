import { Image } from "react-native";
import type { ImageSourcePropType } from "react-native";
import { theme } from "./theme";
import type { FragranceFamily } from "@/core/types";

/**
 * Original, minimalist bottle-art per fragrance family (not scanned/scraped
 * product photography, which would raise brand copyright and retailer
 * terms-of-service problems). Fragrances sharing a family share an
 * illustration, so the app still reads as visually consistent rather than a
 * grid of mismatched licensed photos.
 */
const FAMILY_ART: Record<FragranceFamily, ImageSourcePropType> = {
  citrus: require("../../assets/images/fragrance-art/bottle-citrus.png"),
  aromatic: require("../../assets/images/fragrance-art/bottle-aromatic.png"),
  woody: require("../../assets/images/fragrance-art/bottle-woody.png"),
  amber: require("../../assets/images/fragrance-art/bottle-amber.png"),
  spicy: require("../../assets/images/fragrance-art/bottle-spicy.png"),
  floral: require("../../assets/images/fragrance-art/bottle-floral.png"),
  gourmand: require("../../assets/images/fragrance-art/bottle-gourmand.png"),
  aquatic: require("../../assets/images/fragrance-art/bottle-aquatic.png"),
  green: require("../../assets/images/fragrance-art/bottle-green.png"),
  musk: require("../../assets/images/fragrance-art/bottle-musk.png"),
};

interface FragranceArtProps {
  family: FragranceFamily;
  /** Fraction of the card the art should occupy, e.g. 0.33 for a third. */
  fraction?: number;
}

/**
 * Anchors a fragrance's bottle art to the bottom-right corner of whatever
 * card it's placed in, sized as a fraction of the card. The card itself
 * must not clip overflow, but since this never exceeds the card's own
 * bounds (it's flush against the bottom-right edge) nothing spills out.
 */
export function FragranceArt({ family, fraction = 0.33 }: FragranceArtProps) {
  const size = `${fraction * 100}%` as const;

  return (
    <Image
      source={FAMILY_ART[family]}
      resizeMode="contain"
      style={{
        position: "absolute",
        right: 0,
        bottom: 0,
        width: size,
        height: size,
        borderRadius: theme.smallCornerRadius / 2,
        borderBottomRightRadius: theme.cornerRadius,
      }}
    />
  );
}
