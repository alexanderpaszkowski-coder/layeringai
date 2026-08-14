import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AddFragranceSheet } from "@/components/AddFragranceSheet";
import { FragranceArt } from "@/components/FragranceArt";
import { IntensityDrop } from "@/components/IntensityDrop";
import { RoundedCard } from "@/components/RoundedCard";
import { theme } from "@/components/theme";
import { fragranceById } from "@/core/database";
import { intensityLevel } from "@/core/types";
import type { Fragrance } from "@/core/types";
import { useAppStore } from "@/store/useAppStore";

export default function CollectionScreen() {
  const ownedIds = useAppStore((state) => state.ownedFragranceIds);
  const addOwnedFragrance = useAppStore((state) => state.addOwnedFragrance);
  const [isAddSheetVisible, setAddSheetVisible] = useState(false);

  const ownedFragrances = useMemo(
    () => ownedIds.map((id) => fragranceById(id)).filter((f): f is Fragrance => Boolean(f)),
    [ownedIds]
  );

  const handleSelect = (fragrance: Fragrance) => {
    addOwnedFragrance(fragrance.id);
    setAddSheetVisible(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>My Collection</Text>
      </View>

      {ownedFragrances.length === 0 ? (
        <View style={styles.emptyWrapper}>
          <RoundedCard style={styles.emptyCard}>
            <Ionicons name="albums-outline" size={36} color={theme.accent} style={{ marginBottom: 8 }} />
            <Text style={styles.emptyTitle}>No fragrances yet</Text>
            <Text style={styles.emptyMessage}>
              Add what you own by searching or scanning a bottle.
            </Text>
            <View style={styles.emptyActions}>
              <TouchableOpacity
                style={[styles.emptyButton, styles.emptyButtonPrimary]}
                onPress={() => setAddSheetVisible(true)}
              >
                <Text style={styles.emptyButtonPrimaryText}>Search</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.emptyButton, styles.emptyButtonSecondary]}
                onPress={() => router.push("/scan")}
              >
                <Text style={styles.emptyButtonSecondaryText}>Scan</Text>
              </TouchableOpacity>
            </View>
          </RoundedCard>
        </View>
      ) : (
        <FlatList
          data={[...ownedFragrances, null]}
          keyExtractor={(item, index) => item?.id ?? `add-${index}`}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.gridRow}
          renderItem={({ item }) =>
            item ? (
              <TouchableOpacity
                style={styles.gridItem}
                activeOpacity={0.85}
                onPress={() => router.push(`/fragrance/${item.id}`)}
              >
                <RoundedCard padding={16} style={styles.squareCard}>
                  <IntensityDrop level={intensityLevel(item.intensity)} />
                  <Text style={styles.cardName} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.cardBrand}>{item.brand}</Text>
                  <FragranceArt family={item.family} />
                </RoundedCard>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.gridItem}
                activeOpacity={0.85}
                onPress={() => setAddSheetVisible(true)}
              >
                <RoundedCard padding={16} style={[styles.squareCard, styles.addCard]}>
                  <Ionicons name="add" size={24} color={theme.accent} />
                  <Text style={styles.addLabel}>Add</Text>
                </RoundedCard>
              </TouchableOpacity>
            )
          }
        />
      )}

      <AddFragranceSheet
        visible={isAddSheetVisible}
        title="Add fragrance"
        onClose={() => setAddSheetVisible(false)}
        onSelect={handleSelect}
      />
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
  emptyWrapper: {
    padding: theme.spacing,
  },
  emptyCard: {
    alignItems: "center",
    paddingVertical: 28,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: theme.textPrimary,
    marginBottom: 6,
  },
  emptyMessage: {
    fontSize: 14,
    color: theme.textSecondary,
    textAlign: "center",
    marginBottom: 16,
  },
  emptyActions: {
    flexDirection: "row",
    gap: 12,
  },
  emptyButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: theme.smallCornerRadius,
  },
  emptyButtonPrimary: {
    backgroundColor: theme.accent,
  },
  emptyButtonPrimaryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  emptyButtonSecondary: {
    borderWidth: 1,
    borderColor: theme.accent,
  },
  emptyButtonSecondaryText: {
    color: theme.accent,
    fontWeight: "600",
  },
  grid: {
    padding: theme.spacing,
    gap: 16,
  },
  gridRow: {
    gap: 16,
  },
  gridItem: {
    flex: 1,
  },
  squareCard: {
    aspectRatio: 1,
    gap: 8,
  },
  addCard: {
    alignItems: "center",
    justifyContent: "center",
  },
  addLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: theme.textSecondary,
  },
  cardName: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  cardBrand: {
    fontSize: 12,
    color: theme.textSecondary,
  },
});
