// hooks/useReminderStore.ts
// LOCAL-FIRST: reads from AsyncStorage cache instantly, syncs Firestore in bg
import { create } from "zustand";
import {
  collection, addDoc, deleteDoc, doc,
  updateDoc, query, where, onSnapshot, Unsubscribe,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { ReminderType } from "../types/reminder";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { scheduleReminderNotification, cancelNotification } from "../lib/notifications";

const CACHE_KEY = "reminders_cache";

interface ReminderStore {
  reminders: ReminderType[];
  isLoading: boolean;

  addReminder:    (r: Omit<ReminderType, "id">) => Promise<void>;
  subscribeReminders: ()           => Promise<Unsubscribe | null>;
  deleteReminder: (id: string)     => Promise<void>;
  updateReminder: (id: string, updates: Partial<ReminderType>) => Promise<void>;
  toggleReminderStatus: (id: string) => Promise<void>;
  getLatestReminders:   () => ReminderType[];
  getByCategory:        (cat: string) => ReminderType[];
  getEmergencyReminders:() => ReminderType[];
}

// ── helpers ──────────────────────────────────────────────────────────────────

async function saveCache(data: ReminderType[]) {
  try { await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (_) {}
}

async function loadCache(): Promise<ReminderType[]> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) { return []; }
}

async function getMyPhone(): Promise<string | null> {
  try {
    const s = await AsyncStorage.getItem("loggedInUser");
    return s ? JSON.parse(s).phone : null;
  } catch (_) { return null; }
}

// ── store ─────────────────────────────────────────────────────────────────────

export const useReminderStore = create<ReminderStore>((set, get) => ({
  reminders: [],
  isLoading: false,

  // ── ADD ────────────────────────────────────────────────────────────────────
  addReminder: async (reminder) => {
    try {
      const phone = await getMyPhone();
      if (!phone) return;

      const docRef = await addDoc(collection(db, "reminders"), {
        ...reminder,
        userId: phone,
        createdAt: Date.now(),
      });

      // Schedule local notification if scheduledAt is set
      if (reminder.scheduledAt && reminder.scheduledAt > Date.now()) {
        await scheduleReminderNotification(
          docRef.id,
          reminder.title,
          `${reminder.category} reminder`,
          new Date(reminder.scheduledAt),
          reminder.repeatType ?? "none",
        );
      }
    } catch (e) { console.log("ADD ERR:", e); }
  },

  // ── SUBSCRIBE (real-time + local cache) ────────────────────────────────────
  subscribeReminders: async () => {
    try {
      set({ isLoading: true });

      // 1. show cached data instantly
      const cached = await loadCache();
      if (cached.length) set({ reminders: cached, isLoading: false });

      const phone = await getMyPhone();
      if (!phone) { set({ isLoading: false }); return null; }

      const q = query(collection(db, "reminders"), where("userId", "==", phone));

      const unsub = onSnapshot(q, (snap) => {
        const data: ReminderType[] = snap.docs.map((d) => {
          const r = d.data();
          return {
            id:           d.id,
            userId:       String(r.userId       ?? ""),
            title:        String(r.title        ?? ""),
            sender:       String(r.sender       ?? ""),
            receiver:     String(r.receiver     ?? ""),
            contactId:    String(r.contactId    ?? ""),
            type:         String(r.type         ?? "text"),
            status:       String(r.status       ?? "pending"),
            time:         String(r.time         ?? ""),
            color:        String(r.color        ?? "border-cyan-400/30"),
            priority:     String(r.priority     ?? "normal"),
            category:     (r.category           ?? "general") as any,
            repeatType:   (r.repeatType         ?? "none") as any,
            repeatDays:   r.repeatDays          ?? [],
            scheduledAt:  Number(r.scheduledAt  ?? 0),
            locationBased:Boolean(r.locationBased ?? false),
            locationName: String(r.locationName ?? ""),
            locationLat:  Number(r.locationLat  ?? 0),
            locationLng:  Number(r.locationLng  ?? 0),
            locationRadiusMeters: Number(r.locationRadiusMeters ?? 100),
            periodTrackingDate: String(r.periodTrackingDate ?? ""),
            createdAt:    Number(r.createdAt    ?? Date.now()),
            isGroup:      Boolean(r.isGroup     ?? false),
            note:         String(r.note         ?? ""),
            editedAt:     Number(r.editedAt     ?? 0),
          };
        });
        const sorted = data.sort((a, b) => b.createdAt - a.createdAt);
        set({ reminders: sorted, isLoading: false });
        saveCache(sorted); // persist locally
      }, (err) => {
        console.log("SNAPSHOT ERR:", err);
        set({ isLoading: false });
      });

      return unsub;
    } catch (e) {
      console.log("SUBSCRIBE ERR:", e);
      set({ isLoading: false });
      return null;
    }
  },

  // ── DELETE ─────────────────────────────────────────────────────────────────
  deleteReminder: async (id) => {
    try {
      // Optimistic local update
      set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) }));
      await cancelNotification(id);
      await deleteDoc(doc(db, "reminders", id));
    } catch (e) { console.log("DELETE ERR:", e); }
  },

  // ── UPDATE (full partial update) ───────────────────────────────────────────
  updateReminder: async (id, updates) => {
    try {
      // Optimistic
      set((s) => ({
        reminders: s.reminders.map((r) =>
          r.id === id ? { ...r, ...updates, editedAt: Date.now() } : r
        ),
      }));

      await updateDoc(doc(db, "reminders", id), { ...updates, editedAt: Date.now() });

      // Reschedule notification if time changed
      const reminder = get().reminders.find((r) => r.id === id);
      if (reminder?.scheduledAt && reminder.scheduledAt > Date.now()) {
        await cancelNotification(id);
        await scheduleReminderNotification(
          id,
          reminder.title,
          `${reminder.category} reminder`,
          new Date(reminder.scheduledAt),
          reminder.repeatType ?? "none",
        );
      }
    } catch (e) { console.log("UPDATE ERR:", e); }
  },

  // ── TOGGLE STATUS ──────────────────────────────────────────────────────────
  toggleReminderStatus: async (id) => {
    const reminder = get().reminders.find((r) => r.id === id);
    if (!reminder) return;
    const newStatus = reminder.status === "done" ? "pending" : "done";
    // Optimistic
    set((s) => ({
      reminders: s.reminders.map((r) => r.id === id ? { ...r, status: newStatus } : r),
    }));
    try {
      await updateDoc(doc(db, "reminders", id), { status: newStatus });
    } catch (e) { console.log("TOGGLE ERR:", e); }
  },

  // ── GETTERS ────────────────────────────────────────────────────────────────
  getLatestReminders: () => {
    const grouped: Record<string, ReminderType> = {};
    get().reminders.forEach((r) => {
      if (!grouped[r.contactId] || r.createdAt > grouped[r.contactId].createdAt)
        grouped[r.contactId] = r;
    });
    return Object.values(grouped).sort((a, b) => b.createdAt - a.createdAt);
  },

  getByCategory: (cat) =>
    get().reminders.filter((r) => r.category === cat)
      .sort((a, b) => b.createdAt - a.createdAt),

  getEmergencyReminders: () =>
    get().reminders.filter((r) => r.priority === "emergency")
      .sort((a, b) => b.createdAt - a.createdAt),
}));
