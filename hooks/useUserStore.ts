import { create } from "zustand";

interface UserType {

  uid: string;

  name: string;

  phone: string;

  email?: string;

  bio?: string;
}

interface UserStore {

  user: UserType | null;

  setUser: (
    user: UserType
  ) => void;

  logoutUser: () => void;
}

export const useUserStore =
  create<UserStore>(
    (set) => ({

      user: null,

      setUser: (user) =>
        set({ user }),

      logoutUser: () =>
        set({
          user: null,
        }),
    })
  );