import { create } from "zustand";

import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  query,
  where,
  onSnapshot,
  Unsubscribe,
  deleteDoc,
} from "firebase/firestore";

import { db } from "../lib/firebase";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { FriendRequestType } from "../types/friend-request";

interface FriendStore {
  requests: FriendRequestType[];
  friends: string[];
  isLoading: boolean;

  sendRequest: (
    receiverPhone: string,
    receiverName: string
  ) => Promise<void>;

  subscribeRequests: () => Promise<Unsubscribe | null>;

  // Legacy fallback
  fetchRequests: () => Promise<void>;

  acceptRequest: (request: FriendRequestType) => Promise<void>;

  rejectRequest: (requestId: string) => Promise<void>;

  cancelSentRequest: (requestId: string) => Promise<void>;

  getSentRequests: () => Promise<FriendRequestType[]>;
}

export const useFriendStore = create<FriendStore>((set, get) => ({
  requests: [],
  friends: [],
  isLoading: false,

  // =====================
  // SEND REQUEST — fixed senderName
  // =====================

  sendRequest: async (receiverPhone, receiverName) => {
    try {
      const savedUser = await AsyncStorage.getItem("loggedInUser");
      if (!savedUser) return;

      const me = JSON.parse(savedUser);

      // Get full user profile to get name
      const usersSnap = await getDocs(
        query(
          collection(db, "users"),
          where("phone", "==", me.phone)
        )
      );

      let senderName = "Unknown";

      if (!usersSnap.empty) {
        const userData = usersSnap.docs[0].data();
        senderName = userData.name || "Unknown";
      }

      // Check if request already sent
      const existingSnap = await getDocs(
        query(
          collection(db, "friend_requests"),
          where("senderPhone", "==", me.phone),
          where("receiverPhone", "==", receiverPhone),
          where("status", "==", "pending")
        )
      );

      if (!existingSnap.empty) {
        console.log("Request already sent");
        return;
      }

      await addDoc(collection(db, "friend_requests"), {
        senderPhone: me.phone,
        senderName,           // ✅ Fixed — actual name from Firestore
        receiverPhone,
        receiverName,
        status: "pending",
        createdAt: Date.now(),
      });

    } catch (error) {
      console.log("SEND REQUEST ERROR:", error);
    }
  },

  // =====================
  // REAL-TIME SUBSCRIBE — incoming requests
  // =====================

  subscribeRequests: async () => {
    try {
      set({ isLoading: true });

      const savedUser = await AsyncStorage.getItem("loggedInUser");
      if (!savedUser) {
        set({ isLoading: false });
        return null;
      }

      const me = JSON.parse(savedUser);

      const q = query(
        collection(db, "friend_requests"),
        where("receiverPhone", "==", me.phone),
        where("status", "==", "pending")
      );

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const data = snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          })) as FriendRequestType[];

          set({ requests: data, isLoading: false });
        },
        (error) => {
          console.log("FRIEND SNAPSHOT ERROR:", error);
          set({ isLoading: false });
        }
      );

      return unsubscribe;

    } catch (error) {
      console.log("SUBSCRIBE ERROR:", error);
      set({ isLoading: false });
      return null;
    }
  },

  // =====================
  // FETCH (legacy fallback)
  // =====================

  fetchRequests: async () => {
    try {
      const savedUser = await AsyncStorage.getItem("loggedInUser");
      if (!savedUser) return;

      const me = JSON.parse(savedUser);

      const q = query(
        collection(db, "friend_requests"),
        where("receiverPhone", "==", me.phone),
        where("status", "==", "pending")
      );

      const snap = await getDocs(q);

      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as FriendRequestType[];

      set({ requests: data });

    } catch (error) {
      console.log("FETCH REQUESTS ERROR:", error);
    }
  },

  // =====================
  // ACCEPT REQUEST
  // =====================

  acceptRequest: async (request) => {
    try {
      // Update request status
      await updateDoc(
        doc(db, "friend_requests", request.id),
        { status: "accepted" }
      );

      // Add each other as friends in users collection
      const savedUser = await AsyncStorage.getItem("loggedInUser");
      if (!savedUser) return;

      const me = JSON.parse(savedUser);

      // Get both user docs
      const mySnap = await getDocs(
        query(collection(db, "users"), where("phone", "==", me.phone))
      );

      const senderSnap = await getDocs(
        query(collection(db, "users"), where("phone", "==", request.senderPhone))
      );

      if (!mySnap.empty) {
        const myDoc = mySnap.docs[0];
        const myFriends: string[] = myDoc.data().friends || [];
        if (!myFriends.includes(request.senderPhone)) {
          await updateDoc(doc(db, "users", myDoc.id), {
            friends: [...myFriends, request.senderPhone],
          });
        }
      }

      if (!senderSnap.empty) {
        const senderDoc = senderSnap.docs[0];
        const senderFriends: string[] = senderDoc.data().friends || [];
        if (!senderFriends.includes(me.phone)) {
          await updateDoc(doc(db, "users", senderDoc.id), {
            friends: [...senderFriends, me.phone],
          });
        }
      }

      // onSnapshot will auto-remove from requests list

    } catch (error) {
      console.log("ACCEPT ERROR:", error);
    }
  },

  // =====================
  // REJECT REQUEST
  // =====================

  rejectRequest: async (requestId) => {
    try {
      await updateDoc(doc(db, "friend_requests", requestId), {
        status: "rejected",
      });
      // onSnapshot auto-removes from list

    } catch (error) {
      console.log("REJECT ERROR:", error);
    }
  },

  // =====================
  // CANCEL SENT REQUEST
  // =====================

  cancelSentRequest: async (requestId) => {
    try {
      await deleteDoc(doc(db, "friend_requests", requestId));
    } catch (error) {
      console.log("CANCEL ERROR:", error);
    }
  },

  // =====================
  // GET SENT REQUESTS
  // =====================

  getSentRequests: async () => {
    try {
      const savedUser = await AsyncStorage.getItem("loggedInUser");
      if (!savedUser) return [];

      const me = JSON.parse(savedUser);

      const q = query(
        collection(db, "friend_requests"),
        where("senderPhone", "==", me.phone),
        where("status", "==", "pending")
      );

      const snap = await getDocs(q);

      return snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as FriendRequestType[];

    } catch (error) {
      console.log("GET SENT ERROR:", error);
      return [];
    }
  },
}));