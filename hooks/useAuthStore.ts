import { create } from "zustand";

interface AuthStore {

  phone: string;

  isLoggedIn: boolean;

  isProfileCompleted: boolean;

  setPhone: (
    phone: string
  ) => void;

  login: () => void;

  logout: () => void;

  completeProfile: () => void;

  restoreAuth: (
    loggedIn: boolean,
    profileCompleted: boolean
  ) => void;
}

export const useAuthStore =
  create<AuthStore>(
    (set) => ({

      phone: "",

      isLoggedIn: false,

      isProfileCompleted: false,

      setPhone: (phone) =>
        set({ phone }),

      login: () =>
        set({
          isLoggedIn: true,
        }),

      logout: () =>
        set({
          isLoggedIn: false,
          isProfileCompleted: false,
          phone: "",
        }),

      completeProfile: () =>
        set({
          isProfileCompleted: true,
        }),

      restoreAuth: (
        loggedIn,
        profileCompleted
      ) =>
        set({
          isLoggedIn: loggedIn,
          isProfileCompleted:
            profileCompleted,
        }),
    })
  );