import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface AvatarSelectionState {
  selectedPresetIds: Record<string, string>;
  setPresetId: (userId: string, presetId: string) => void;
  clearPresetId: (userId: string) => void;
}

export const useAvatarSelectionStore = create<AvatarSelectionState>()(
  persist(
    (set) => ({
      selectedPresetIds: {},
      setPresetId: (userId, presetId) =>
        set((state) => ({
          selectedPresetIds: {
            ...state.selectedPresetIds,
            [userId]: presetId,
          },
        })),
      clearPresetId: (userId) =>
        set((state) => {
          if (!(userId in state.selectedPresetIds)) return state;
          const next = { ...state.selectedPresetIds };
          delete next[userId];
          return { selectedPresetIds: next };
        }),
    }),
    {
      name: 'dorato:avatar-selections',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
