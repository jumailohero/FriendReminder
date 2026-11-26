import { create } from "zustand";

export interface UserType {

  uid: string;

  name: string;

  phone: string;

  username?: string;

  email?: string;

  bio?: string;

  city?: string;

  avatar?: string;

  friends?: string[];

  friendRequests?: string[];

  sentRequests?: string[];

  groups?: string[];

  isOnline?: boolean;

  lastSeen?: number;
}

interface UserStore {

  user: UserType | null;

  setUser: (
    user: UserType
  ) => void;

  logoutUser: () => void;

  updateProfile: (
    data: Partial<UserType>
  ) => void;

  addFriend: (
    uid: string
  ) => void;

  removeFriend: (
    uid: string
  ) => void;

  addFriendRequest: (
    uid: string
  ) => void;

  removeFriendRequest: (
    uid: string
  ) => void;

  setOnlineStatus: (
    online: boolean
  ) => void;
}

export const useUserStore =
  create<UserStore>(
    (set) => ({

      user: null,

      // =====================
      // SET USER
      // =====================

      setUser: (user) =>
        set({
          user: {

            ...user,

            friends:
              user.friends || [],

            friendRequests:
              user.friendRequests || [],

            sentRequests:
              user.sentRequests || [],

            groups:
              user.groups || [],

            isOnline: true,

            lastSeen:
              Date.now(),
          },
        }),

      // =====================
      // LOGOUT
      // =====================

      logoutUser: () =>
        set({
          user: null,
        }),

      // =====================
      // UPDATE PROFILE
      // =====================

      updateProfile: (
        data
      ) =>

        set((state) => {

          if (
            !state.user
          ) {

            return state;
          }

          return {

            user: {

              ...state.user,

              ...data,
            },
          };
        }),

      // =====================
      // ADD FRIEND
      // =====================

      addFriend: (
        uid
      ) =>

        set((state) => {

          if (
            !state.user
          ) {

            return state;
          }

          return {

            user: {

              ...state.user,

              friends: [

                ...(state.user
                  .friends || []),

                uid,
              ],
            },
          };
        }),

      // =====================
      // REMOVE FRIEND
      // =====================

      removeFriend: (
        uid
      ) =>

        set((state) => {

          if (
            !state.user
          ) {

            return state;
          }

          return {

            user: {

              ...state.user,

              friends:
                (
                  state.user
                    .friends || []
                ).filter(
                  (id) =>
                    id !== uid
                ),
            },
          };
        }),

      // =====================
      // ADD FRIEND REQUEST
      // =====================

      addFriendRequest: (
        uid
      ) =>

        set((state) => {

          if (
            !state.user
          ) {

            return state;
          }

          return {

            user: {

              ...state.user,

              friendRequests:
                [

                  ...(state.user
                    .friendRequests ||
                    []),

                  uid,
                ],
            },
          };
        }),

      // =====================
      // REMOVE REQUEST
      // =====================

      removeFriendRequest:
        (uid) =>

          set((state) => {

            if (
              !state.user
            ) {

              return state;
            }

            return {

              user: {

                ...state.user,

                friendRequests:
                  (
                    state.user
                      .friendRequests ||
                    []
                  ).filter(
                    (id) =>
                      id !== uid
                  ),
              },
            };
          }),

      // =====================
      // ONLINE STATUS
      // =====================

      setOnlineStatus:
        (online) =>

          set((state) => {

            if (
              !state.user
            ) {

              return state;
            }

            return {

              user: {

                ...state.user,

                isOnline:
                  online,

                lastSeen:
                  Date.now(),
              },
            };
          }),
    })
  );