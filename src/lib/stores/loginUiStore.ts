import { create } from "zustand";

// One shared login drawer for the whole site (see LoginDrawerHost). Anything can open it,
// for example the cart when the customer's login has expired.
interface LoginUiState {
  open: boolean;
  message: string | null;
  show: (message?: string | null) => void;
  close: () => void;
}

export const useLoginUi = create<LoginUiState>((set) => ({
  open: false,
  message: null,
  show: (message = null) => set({ open: true, message }),
  close: () => set({ open: false, message: null }),
}));
