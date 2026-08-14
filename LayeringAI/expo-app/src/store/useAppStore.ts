import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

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
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => () => {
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
