import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RoundedCard } from "@/components/RoundedCard";
import { theme } from "@/components/theme";
import { useAppStore } from "@/store/useAppStore";

const { width: screenWidth } = Dimensions.get("window");

const PAGES = [
  {
    icon: "layers-outline" as const,
    title: "Layer with confidence",
    message: "Scan what you own, or a bottle at the store, and see what pairs well.",
  },
  {
    icon: "sparkles-outline" as const,
    title: "Simple, honest suggestions",
    message: "Every match comes with a short reason, not just a score.",
  },
];

export default function OnboardingScreen() {
  const [page, setPage] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / screenWidth);
    setPage(index);
  };

  const advance = () => {
    if (page < PAGES.length - 1) {
      scrollRef.current?.scrollTo({ x: (page + 1) * screenWidth, animated: true });
      setPage(page + 1);
    } else {
      completeOnboarding();
      router.replace("/(tabs)");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.pagerWrapper}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScrollEnd}
        >
          {PAGES.map((item) => (
            <View key={item.title} style={{ width: screenWidth }}>
              <RoundedCard style={styles.pageCard}>
                <Ionicons name={item.icon} size={44} color={theme.accent} style={styles.icon} />
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.message}>{item.message}</Text>
              </RoundedCard>
            </View>
          ))}
        </ScrollView>

        <View style={styles.dots}>
          {PAGES.map((item, index) => (
            <View
              key={item.title}
              style={[styles.dot, index === page && styles.dotActive]}
            />
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.cta} onPress={advance} activeOpacity={0.85}>
        <Text style={styles.ctaText}>{page === PAGES.length - 1 ? "Get started" : "Next"}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
    justifyContent: "space-between",
  },
  pagerWrapper: {
    flex: 1,
    justifyContent: "center",
  },
  pageCard: {
    marginHorizontal: theme.spacing,
    alignItems: "center",
    paddingVertical: 40,
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    color: theme.textPrimary,
    textAlign: "center",
    marginBottom: 10,
  },
  message: {
    fontSize: 16,
    color: theme.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 20,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#00000022",
  },
  dotActive: {
    backgroundColor: theme.accent,
    width: 20,
  },
  cta: {
    backgroundColor: theme.accent,
    borderRadius: theme.cornerRadius,
    marginHorizontal: theme.spacing,
    marginBottom: theme.spacing,
    paddingVertical: 18,
    alignItems: "center",
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
});
