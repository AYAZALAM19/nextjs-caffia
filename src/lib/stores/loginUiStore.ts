import { create } from "zustand";

// One shared login drawer for the whole site (see LoginDrawerHost). Anything can open it,
// for example the cart when the customer's login has expired. `redirectTo` is where to go once
// the customer is logged in (the checkout, when they came from there).
interface LoginUiState {
  open: boolean;
  message: string | null;
  redirectTo: string | null;
  show: (message?: string | null, redirectTo?: string | null) => void;
  close: () => void;
}

export const useLoginUi = create<LoginUiState>((set) => ({
  open: false,
  message: null,
  redirectTo: null,
  show: (message = null, redirectTo = null) => set({ open: true, message, redirectTo }),
  close: () => set({ open: false, message: null, redirectTo: null }),
}));
