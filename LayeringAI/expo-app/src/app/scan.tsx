import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { AddFragranceSheet } from "@/components/AddFragranceSheet";
import { RoundedCard } from "@/components/RoundedCard";
import { theme } from "@/components/theme";
import type { Fragrance } from "@/core/types";

/**
 * The camera capture flow. Expo Go does not support on-device text
 * recognition (that requires a custom native module outside Expo Go's
 * fixed set of bundled modules), so this honestly surfaces "no confident
 * match" after a capture rather than pretending to read the label, and
 * always offers manual search as a graceful fallback.
 */
export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [didCapture, setDidCapture] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [showManualSearch, setShowManualSearch] = useState(false);

  const handleCapture = async () => {
    if (isCapturing) return;
    setIsCapturing(true);
    try {
      await cameraRef.current?.takePictureAsync({ skipProcessing: true });
    } catch {
      // Fall through to the manual search fallback either way.
    } finally {
      setIsCapturing(false);
      setDidCapture(true);
    }
  };

  const handleSelect = (fragrance: Fragrance) => {
    setShowManualSearch(false);
    router.push(`/fragrance/${fragrance.id}`);
  };

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.permissionContainer]}>
        <TouchableOpacity style={styles.closeButtonAbsolute} onPress={() => router.back()}>
          <Ionicons name="close" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <RoundedCard style={styles.permissionCard}>
          <Ionicons name="camera-outline" size={36} color={theme.accent} style={styles.permissionIcon} />
          <Text style={styles.permissionTitle}>Camera access needed</Text>
          <Text style={styles.permissionMessage}>LayeringAI uses the camera to read fragrance labels.</Text>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <Text style={styles.permissionButtonText}>Allow camera</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowManualSearch(true)}>
            <Text style={styles.manualLink}>Search manually instead</Text>
          </TouchableOpacity>
        </RoundedCard>
        <AddFragranceSheet
          visible={showManualSearch}
          title="Search fragrances"
          onClose={() => setShowManualSearch(false)}
          onSelect={handleSelect}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />

      <View style={styles.overlay}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
            <Ionicons name="close" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {didCapture ? (
          <View style={styles.resultWrapper}>
            <RoundedCard style={styles.resultCard}>
              <Text style={styles.resultTitle}>No confident match</Text>
              <Text style={styles.resultMessage}>
                Automatic label recognition is not available in this preview build. Search by name
                instead.
              </Text>
              <View style={styles.resultActions}>
                <TouchableOpacity
                  style={[styles.resultButton, styles.resultButtonSecondary]}
                  onPress={() => setDidCapture(false)}
                >
                  <Text style={styles.resultButtonSecondaryText}>Retake</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.resultButton, styles.resultButtonPrimary]}
                  onPress={() => setShowManualSearch(true)}
                >
                  <Text style={styles.resultButtonPrimaryText}>Search manually</Text>
                </TouchableOpacity>
              </View>
            </RoundedCard>
          </View>
        ) : (
          <>
            <View style={styles.frameWrapper}>
              <View style={styles.frame} />
              <Text style={styles.frameLabel}>Center the label</Text>
            </View>
            <View style={styles.captureBar}>
              <TouchableOpacity style={styles.manualLinkWrapper} onPress={() => setShowManualSearch(true)}>
                <Text style={styles.manualLinkLight}>Search manually</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCapture} disabled={isCapturing}>
                <View style={styles.captureOuter}>
                  <View style={styles.captureInner} />
                </View>
              </TouchableOpacity>
              <View style={styles.captureBarSpacer} />
            </View>
          </>
        )}
      </View>

      <AddFragranceSheet
        visible={showManualSearch}
        title="Search fragrances"
        onClose={() => setShowManualSearch(false)}
        onSelect={handleSelect}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  permissionContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing,
  },
  permissionCard: {
    alignItems: "center",
    width: "100%",
  },
  permissionIcon: {
    marginBottom: 8,
  },
  permissionTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: theme.textPrimary,
    marginBottom: 6,
  },
  permissionMessage: {
    fontSize: 14,
    color: theme.textSecondary,
    textAlign: "center",
    marginBottom: 16,
  },
  permissionButton: {
    backgroundColor: theme.accent,
    borderRadius: theme.smallCornerRadius,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginBottom: 12,
  },
  permissionButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  manualLink: {
    color: theme.accent,
    fontWeight: "500",
  },
  closeButtonAbsolute: {
    position: "absolute",
    top: 60,
    left: theme.spacing,
    backgroundColor: "#00000059",
    borderRadius: 22,
    padding: 12,
  },
  overlay: {
    flex: 1,
    justifyContent: "space-between",
  },
  topBar: {
    flexDirection: "row",
    padding: theme.spacing,
    paddingTop: 50,
  },
  closeButton: {
    backgroundColor: "#00000059",
    borderRadius: 22,
    padding: 12,
  },
  frameWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  frame: {
    width: 260,
    height: 340,
    borderRadius: theme.cornerRadius,
    borderWidth: 2,
    borderColor: "#FFFFFFD9",
  },
  frameLabel: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "500",
  },
  captureBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing,
    paddingBottom: 40,
  },
  manualLinkWrapper: {
    width: 110,
  },
  manualLinkLight: {
    color: "#FFFFFFD9",
    fontSize: 14,
    fontWeight: "500",
  },
  captureOuter: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 4,
    borderColor: "#FFFFFF66",
    alignItems: "center",
    justifyContent: "center",
  },
  captureInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#FFFFFF",
  },
  captureBarSpacer: {
    width: 110,
  },
  resultWrapper: {
    padding: theme.spacing,
  },
  resultCard: {
    gap: 12,
  },
  resultTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: theme.textPrimary,
  },
  resultMessage: {
    fontSize: 14,
    color: theme.textSecondary,
  },
  resultActions: {
    flexDirection: "row",
    gap: 12,
  },
  resultButton: {
    flex: 1,
    borderRadius: theme.smallCornerRadius,
    paddingVertical: 12,
    alignItems: "center",
  },
  resultButtonPrimary: {
    backgroundColor: theme.accent,
  },
  resultButtonPrimaryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  resultButtonSecondary: {
    borderWidth: 1,
    borderColor: theme.accent,
  },
  resultButtonSecondaryText: {
    color: theme.accent,
    fontWeight: "600",
  },
});
