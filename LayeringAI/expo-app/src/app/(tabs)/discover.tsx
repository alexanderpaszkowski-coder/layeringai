import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FragranceArt } from "@/components/FragranceArt";
import { IntensityDrop } from "@/components/IntensityDrop";
import { RoundedCard } from "@/components/RoundedCard";
import { theme } from "@/components/theme";
import { searchFragrances } from "@/core/database";
import { FAMILY_DISPLAY_NAME, FRAGRANCE_FAMILIES, intensityLevel } from "@/core/types";
import type { FragranceFamily } from "@/core/types";

export default function DiscoverScreen() {
  const [query, setQuery] = useState("");
  const [selectedFamily, setSelectedFamily] = useState<FragranceFamily | null>(null);

  const results = useMemo(() => {
    const base = searchFragrances(query);
    if (!selectedFamily) return base;
    return base.filter((fragrance) => fragrance.family === selectedFamily);
  }, [query, selectedFamily]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Discover</Text>
      </View>

      <View style={styles.searchRow}>
        <Ionicons name="search-outline" size={18} color={theme.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search fragrances"
          placeholderTextColor={theme.textSecondary}
          style={styles.searchInput}
          autoCorrect={false}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters} contentContainerStyle={styles.filtersContent}>
        <FilterChip label="All" isSelected={selectedFamily === null} onPress={() => setSelectedFamily(null)} />
        {FRAGRANCE_FAMILIES.map((family) => (
          <FilterChip
            key={family}
            label={FAMILY_DISPLAY_NAME[family]}
            isSelected={selectedFamily === family}
            onPress={() => setSelectedFamily(family)}
          />
        ))}
      </ScrollView>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item }) => (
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
        )}
      />
    </SafeAreaView>
  );
}

function FilterChip({
  label,
  isSelected,
  onPress,
}: {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, isSelected && styles.chipSelected]}
      activeOpacity={0.85}
    >
      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{label}</Text>
    </TouchableOpacity>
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
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: theme.spacing,
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: theme.smallCornerRadius,
    backgroundColor: theme.cardBackground,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: theme.textPrimary,
  },
  filters: {
    marginTop: 14,
    marginBottom: 6,
  },
  filtersContent: {
    paddingHorizontal: theme.spacing,
    gap: 10,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: theme.cardBackground,
    marginRight: 10,
  },
  chipSelected: {
    backgroundColor: theme.accent,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "500",
    color: theme.textPrimary,
  },
  chipTextSelected: {
    color: "#FFFFFF",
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
