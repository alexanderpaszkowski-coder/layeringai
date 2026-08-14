import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { FlatList, Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { searchFragrances } from "@/core/catalog/fragranceRepository";
import type { Fragrance } from "@/core/types";
import { theme } from "./theme";

interface AddFragranceSheetProps {
  visible: boolean;
  title?: string;
  onClose: () => void;
  onSelect: (fragrance: Fragrance) => void;
}

/**
 * A minimal search sheet used both to add a fragrance to the owned
 * collection and as the manual fallback from the scan flow.
 */
export function AddFragranceSheet({
  visible,
  title = "Add fragrance",
  onClose,
  onSelect,
}: AddFragranceSheetProps) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchFragrances(query), [query]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle={Platform.OS === "ios" ? "pageSheet" : undefined}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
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

        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.row}
              onPress={() => {
                onSelect(item);
                setQuery("");
              }}
            >
              <Text style={styles.rowTitle}>{item.name}</Text>
              <Text style={styles.rowSubtitle}>{item.brand}</Text>
            </TouchableOpacity>
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={<Text style={styles.empty}>No fragrances found.</Text>}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.cardBackground,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing,
    paddingTop: 12,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  closeText: {
    fontSize: 16,
    color: theme.accent,
    fontWeight: "500",
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: theme.spacing,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: theme.smallCornerRadius,
    backgroundColor: theme.background,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: theme.textPrimary,
  },
  listContent: {
    paddingHorizontal: theme.spacing,
    paddingBottom: 24,
  },
  row: {
    paddingVertical: 12,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: theme.textPrimary,
  },
  rowSubtitle: {
    fontSize: 13,
    color: theme.textSecondary,
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: "#00000010",
  },
  empty: {
    textAlign: "center",
    color: theme.textSecondary,
    marginTop: 40,
  },
});
