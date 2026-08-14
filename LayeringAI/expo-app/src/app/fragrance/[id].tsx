import { Ionicons } from "@expo/vector-icons";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { CompatibilityBar } from "@/components/CompatibilityBar";
import { IntensityDrop } from "@/components/IntensityDrop";
import { PillBadge } from "@/components/PillBadge";
import { RoundedCard } from "@/components/RoundedCard";
import { theme } from "@/components/theme";
import { allFragrances, fragranceById } from "@/core/database";
import { layeringSuggestions } from "@/core/layeringEngine";
import { FAMILY_DISPLAY_NAME, INTENSITY_LABEL, intensityLevel } from "@/core/types";
import type { LayeringSuggestion } from "@/core/types";
import { useAppStore } from "@/store/useAppStore";

export default function FragranceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const fragrance = fragranceById(id);

  const isOwned = useAppStore((state) => (fragrance ? state.isOwned(fragrance.id) : false));
  const addOwnedFragrance = useAppStore((state) => state.addOwnedFragrance);
  const removeOwnedFragrance = useAppStore((state) => state.removeOwnedFragrance);

  const suggestions = useMemo(
    () => (fragrance ? layeringSuggestions(fragrance, allFragrances, 6) : []),
    [fragrance]
  );

  if (!fragrance) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Fragrance not found.</Text>
      </View>
    );
  }

  const toggleOwned = () => {
    if (isOwned) {
      removeOwnedFragrance(fragrance.id);
    } else {
      addOwnedFragrance(fragrance.id);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: fragrance.name,
          headerRight: () => (
            <TouchableOpacity onPress={toggleOwned}>
              <Ionicons
                name={isOwned ? "checkmark-circle" : "add-circle-outline"}
                size={26}
                color={theme.accent}
              />
            </TouchableOpacity>
          ),
        }}
      />
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <RoundedCard style={styles.headerCard}>
          <View style={styles.headerTop}>
            <IntensityDrop level={intensityLevel(fragrance.intensity)} size={30} />
            <PillBadge text={FAMILY_DISPLAY_NAME[fragrance.family]} />
          </View>
          <Text style={styles.name}>{fragrance.name}</Text>
          <Text style={styles.brand}>{fragrance.brand}</Text>
          <Text style={styles.intensityLabel}>{INTENSITY_LABEL[intensityLevel(fragrance.intensity)]} intensity</Text>
        </RoundedCard>

        <RoundedCard style={styles.notesCard}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <NotesRow title="Top" notes={fragrance.topNotes} />
          <NotesRow title="Mid" notes={fragrance.midNotes} />
          <NotesRow title="Base" notes={fragrance.baseNotes} />
        </RoundedCard>

        <View style={styles.suggestionsSection}>
          <Text style={styles.sectionTitleOutside}>Best layering matches</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestionsRow}>
            {suggestions.map((suggestion) => (
              <SuggestionCard key={suggestion.fragrance.id} suggestion={suggestion} />
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </>
  );
}

function NotesRow({ title, notes }: { title: string; notes: string[] }) {
  return (
    <View style={styles.notesRow}>
      <Text style={styles.notesLabel}>{title}</Text>
      <Text style={styles.notesValue}>
        {notes.map((note) => note.charAt(0).toUpperCase() + note.slice(1)).join(", ")}
      </Text>
    </View>
  );
}

function SuggestionCard({ suggestion }: { suggestion: LayeringSuggestion }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => router.push(`/fragrance/${suggestion.fragrance.id}`)}
      style={styles.suggestionWrapper}
    >
      <RoundedCard padding={16} style={styles.suggestionCard}>
        <View style={styles.suggestionTop}>
          <IntensityDrop level={intensityLevel(suggestion.fragrance.intensity)} size={20} />
          {suggestion.expertApproved ? <PillBadge text="Expert" icon="checkmark-done-outline" /> : null}
        </View>
        <Text style={styles.suggestionName} numberOfLines={2}>
          {suggestion.fragrance.name}
        </Text>
        <Text style={styles.suggestionBrand}>{suggestion.fragrance.brand}</Text>
        <CompatibilityBar score={suggestion.score} />
        <Text style={styles.suggestionRationale} numberOfLines={2}>
          {suggestion.rationale}
        </Text>
      </RoundedCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  content: {
    padding: theme.spacing,
    gap: theme.spacing,
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.background,
  },
  notFoundText: {
    color: theme.textSecondary,
    fontSize: 15,
  },
  headerCard: {
    gap: 10,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: theme.textPrimary,
  },
  brand: {
    fontSize: 14,
    color: theme.textSecondary,
  },
  intensityLabel: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  notesCard: {
    gap: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  sectionTitleOutside: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.textPrimary,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  notesRow: {
    gap: 4,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: theme.textSecondary,
  },
  notesValue: {
    fontSize: 14,
    color: theme.textPrimary,
  },
  suggestionsSection: {
    marginTop: -4,
  },
  suggestionsRow: {
    gap: 16,
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  suggestionWrapper: {
    width: 220,
  },
  suggestionCard: {
    gap: 10,
  },
  suggestionTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  suggestionName: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  suggestionBrand: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  suggestionRationale: {
    fontSize: 12,
    color: theme.textSecondary,
  },
});
