import { create } from "zustand";
interface AppState {
  isOverlayLoading: boolean;
  setOverlayLoading: (status: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  isOverlayLoading: false,
  setOverlayLoading: (status) => set({ isOverlayLoading: status }),
}));
