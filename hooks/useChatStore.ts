// hooks/useChatStore.ts  — network-optimized with local cache
import { create } from "zustand";
import {
  collection, addDoc, doc, setDoc, updateDoc,
  query, where, onSnapshot, getDocs, Unsubscribe,
  orderBy, getDoc,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MessageType, ConversationType } from "../types/message";
import { sendPushNotification } from "../lib/notifications";

const CONV_CACHE_KEY   = "conv_cache";
const MSG_CACHE_PREFIX = "msgs_cache_";

// ── cache helpers ─────────────────────────────────────────────────────────────
async function saveConvCache(data: ConversationType[]) {
  try { await AsyncStorage.setItem(CONV_CACHE_KEY, JSON.stringify(data)); } catch (_) {}
}
async function loadConvCache(): Promise<ConversationType[]> {
  try { const r = await AsyncStorage.getItem(CONV_CACHE_KEY); return r ? JSON.parse(r) : []; } catch (_) { return []; }
}
async function saveMsgCache(convId: string, msgs: MessageType[]) {
  try { await AsyncStorage.setItem(MSG_CACHE_PREFIX + convId, JSON.stringify(msgs.slice(-100))); } catch (_) {}
}
async function loadMsgCache(convId: string): Promise<MessageType[]> {
  try { const r = await AsyncStorage.getItem(MSG_CACHE_PREFIX + convId); return r ? JSON.parse(r) : []; } catch (_) { return []; }
}
async function getMyPhone(): Promise<string | null> {
  try { const s = await AsyncStorage.getItem("loggedInUser"); return s ? JSON.parse(s).phone : null; } catch (_) { return null; }
}
const getConvId = (p1: string, p2: string) => [p1, p2].sort().join("_");

// ── store ─────────────────────────────────────────────────────────────────────
interface ChatStore {
  conversations: ConversationType[];
  messages:      Record<string, MessageType[]>;
  isLoading:     boolean;
  myPhone:       string;

  getOrCreateConversation: (receiverPhone: string, receiverName: string) => Promise<string | null>;
  sendMessage:             (convId: string, receiverPhone: string, receiverName: string, text: string, type: "text"|"reminder", priority?: string, reminderTime?: string) => Promise<void>;
  subscribeConversations:  () => Promise<Unsubscribe | null>;
  subscribeMessages:       (convId: string) => Promise<Unsubscribe | null>;
  markAsSeen:              (convId: string) => Promise<void>;
  toggleMessageStatus:     (convId: string, msgId: string, current: string) => Promise<void>;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  conversations: [],
  messages:      {},
  isLoading:     false,
  myPhone:       "",

  // ── GET / CREATE CONVERSATION ─────────────────────────────────────────────
  getOrCreateConversation: async (receiverPhone, receiverName) => {
    try {
      const phone = await getMyPhone();
      if (!phone) return null;

      set({ myPhone: phone });

      // Get my name from cache first
      const cached = await AsyncStorage.getItem("loggedInUser");
      let myName = "Unknown";
      if (cached) {
        const user = JSON.parse(cached);
        if (user.name) myName = user.name;
      }

      const convId  = getConvId(phone, receiverPhone);
      const convRef = doc(db, "conversations", convId);
      const snap    = await getDoc(convRef);

      if (!snap.exists()) {
        await setDoc(convRef, {
          id: convId,
          participants:     [phone, receiverPhone],
          participantNames: { [phone]: myName, [receiverPhone]: receiverName },
          lastMessage:      "",
          lastMessageTime:  Date.now(),
          lastMessageSender:"",
          unreadCount:      { [phone]: 0, [receiverPhone]: 0 },
          createdAt:        Date.now(),
        });
      }
      return convId;
    } catch (e) { console.log("CREATE CONV ERR:", e); return null; }
  },

  // ── SEND MESSAGE ──────────────────────────────────────────────────────────
  sendMessage: async (convId, receiverPhone, receiverName, text, type, priority="normal", reminderTime="") => {
    try {
      const phone = await getMyPhone();
      if (!phone) return;

      // Use cached name for speed (no Firestore read)
      const cached = await AsyncStorage.getItem("loggedInUser");
      let myName = "Unknown";
      if (cached) { const u = JSON.parse(cached); if (u.name) myName = u.name; }

      const color = priority==="important" ? "border-yellow-400/30" : priority==="emergency" ? "border-red-500/40" : "border-cyan-400/30";

      // Optimistic local add
      const tempMsg: MessageType = {
        id: "temp_" + Date.now(),
        conversationId: convId,
        senderPhone: phone,
        receiverPhone,
        senderName: myName,
        text,
        createdAt: Date.now(),
        seen: false,
        type,
        priority: priority as any,
        status: "pending",
        reminderTime,
        color,
      };

      set((s) => ({
        messages: { ...s.messages, [convId]: [...(s.messages[convId] ?? []), tempMsg] },
      }));

      // Write to Firestore
      await addDoc(collection(db, "conversations", convId, "messages"), {
        conversationId: convId,
        senderPhone:    phone,
        receiverPhone,
        senderName:     myName,
        text,
        createdAt:      Date.now(),
        seen:           false,
        type,
        priority,
        status:         "pending",
        reminderTime,
        color,
      });

      // Update conversation metadata
      const convSnap = await getDoc(doc(db, "conversations", convId));
      if (convSnap.exists()) {
        const cur = convSnap.data().unreadCount ?? {};
        await updateDoc(doc(db, "conversations", convId), {
          lastMessage:       text,
          lastMessageTime:   Date.now(),
          lastMessageSender: phone,
          [`unreadCount.${receiverPhone}`]: (cur[receiverPhone] ?? 0) + 1,
        });
      }

      // Push notification — get receiver token lazily
      try {
        const rSnap = await getDocs(query(collection(db,"users"), where("phone","==",receiverPhone)));
        if (!rSnap.empty) {
          const fcm = rSnap.docs[0].data().fcmToken;
          if (fcm) await sendPushNotification(fcm, type==="reminder" ? `🔔 Reminder from ${myName}` : `💬 ${myName}`, text, { convId, senderPhone: phone, senderName: myName });
        }
      } catch (_) {}

    } catch (e) { console.log("SEND ERR:", e); }
  },

  // ── SUBSCRIBE CONVERSATIONS ───────────────────────────────────────────────
  subscribeConversations: async () => {
    try {
      set({ isLoading: true });
      const phone = await getMyPhone();
      if (!phone) { set({ isLoading: false }); return null; }

      set({ myPhone: phone });

      // Show cache instantly
      const cached = await loadConvCache();
      if (cached.length) set({ conversations: cached, isLoading: false });

      const q = query(collection(db,"conversations"), where("participants","array-contains",phone));

      const unsub = onSnapshot(q, (snap) => {
        const data: ConversationType[] = snap.docs.map((d) => ({ id:d.id, ...(d.data() as any) }));
        data.sort((a,b) => b.lastMessageTime - a.lastMessageTime);
        set({ conversations: data, isLoading: false });
        saveConvCache(data);
      }, (e) => { console.log("CONV SNAP ERR:", e); set({ isLoading: false }); });

      return unsub;
    } catch (e) { console.log("SUB CONV ERR:", e); set({ isLoading: false }); return null; }
  },

  // ── SUBSCRIBE MESSAGES ────────────────────────────────────────────────────
  subscribeMessages: async (convId) => {
    try {
      // Show cached messages immediately
      const cached = await loadMsgCache(convId);
      if (cached.length) set((s) => ({ messages: { ...s.messages, [convId]: cached } }));

      const q = query(collection(db,"conversations",convId,"messages"), orderBy("createdAt","asc"));

      const unsub = onSnapshot(q, (snap) => {
        const msgs: MessageType[] = snap.docs.map((d) => ({ id:d.id, ...(d.data() as any) }));
        set((s) => ({ messages: { ...s.messages, [convId]: msgs } }));
        saveMsgCache(convId, msgs);
      }, (e) => { console.log("MSG SNAP ERR:", e); });

      await get().markAsSeen(convId);
      return unsub;
    } catch (e) { console.log("SUB MSG ERR:", e); return null; }
  },

  // ── MARK AS SEEN ──────────────────────────────────────────────────────────
  markAsSeen: async (convId) => {
    try {
      const phone = await getMyPhone();
      if (!phone) return;

      await updateDoc(doc(db,"conversations",convId), { [`unreadCount.${phone}`]: 0 });

      // Batch mark seen
      const snap = await getDocs(query(
        collection(db,"conversations",convId,"messages"),
        where("receiverPhone","==",phone),
        where("seen","==",false)
      ));
      await Promise.all(snap.docs.map((d) => updateDoc(d.ref, { seen:true, seenAt:Date.now() })));
    } catch (e) { console.log("MARK SEEN ERR:", e); }
  },

  // ── TOGGLE STATUS ─────────────────────────────────────────────────────────
  toggleMessageStatus: async (convId, msgId, current) => {
    const newStatus = current==="done" ? "pending" : "done";
    // Optimistic
    set((s) => ({
      messages: {
        ...s.messages,
        [convId]: (s.messages[convId]??[]).map((m) => m.id===msgId ? {...m,status:newStatus} : m),
      },
    }));
    try {
      await updateDoc(doc(db,"conversations",convId,"messages",msgId), { status:newStatus });
    } catch (e) { console.log("TOGGLE ERR:", e); }
  },
}));
