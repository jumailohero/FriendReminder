import { create } from "zustand";

interface AuthStore {

  phone: string;

  isLoggedIn: boolean;

  setPhone: (
    phone: string
  ) => void;

  login: () => void;

  logout: () => void;
}

export const useAuthStore =
  create<AuthStore>(
    (set) => ({

      phone: "",

      isLoggedIn: false,

      setPhone: (phone) =>
        set({ phone }),

      login: () =>
        set({
          isLoggedIn: true,
        }),

      logout: () =>
        set({
          isLoggedIn: false,
          phone: "",
        }),
    })
  );