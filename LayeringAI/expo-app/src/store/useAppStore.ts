import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const noopStorage = {
  getItem: async () => null,
  setItem: async () => {},
  removeItem: async () => {},
};

const getStorage = () => {
  if (Platform.OS === "web" && typeof window === "undefined") {
    return noopStorage;
  }
  return AsyncStorage;
};

interface AppState {
  hasCompletedOnboarding: boolean;
  alwaysUseLightAppearance: boolean;
  ownedFragranceIds: string[];
  hasHydrated: boolean;
  completeOnboarding: () => void;
  setAlwaysUseLightAppearance: (value: boolean) => void;
  addOwnedFragrance: (id: string) => void;
  removeOwnedFragrance: (id: string) => void;
  isOwned: (id: string) => boolean;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hasCompletedOnboarding: false,
      alwaysUseLightAppearance: true,
      ownedFragranceIds: [],
      hasHydrated: false,

      completeOnboarding: () => set({ hasCompletedOnboarding: true }),

      setAlwaysUseLightAppearance: (value) => set({ alwaysUseLightAppearance: value }),

      addOwnedFragrance: (id) => {
        if (get().ownedFragranceIds.includes(id)) return;
        set({ ownedFragranceIds: [id, ...get().ownedFragranceIds] });
      },

      removeOwnedFragrance: (id) => {
        set({ ownedFragranceIds: get().ownedFragranceIds.filter((existing) => existing !== id) });
      },

      isOwned: (id) => get().ownedFragranceIds.includes(id),
    }),
    {
      name: "layeringai-store",
      storage: createJSONStorage(getStorage),
      onRehydrateStorage: () => () => {
        if (Platform.OS === "web" && typeof window === "undefined") return;
        useAppStore.setState({ hasHydrated: true });
      },
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        alwaysUseLightAppearance: state.alwaysUseLightAppearance,
        ownedFragranceIds: state.ownedFragranceIds,
      }),
    }
  )
);
