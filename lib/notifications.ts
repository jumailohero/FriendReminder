// lib/notifications.ts
// Expo push notifications — no Firebase Cloud Functions needed
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { doc, updateDoc, getDocs, query, collection, where } from "firebase/firestore";
import { db } from "./firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ── handler (must be at top level) ───────────────────────────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList:   true,
    shouldPlaySound:  true,
    shouldSetBadge:   true,
  }),
});

// ── register & save token ─────────────────────────────────────────────────────
export async function registerForPushNotifications(): Promise<string | null> {
  try {
    if (!Device.isDevice) return null;

    const { status: existing } = await Notifications.getPermissionsAsync();
    let status = existing;

    if (existing !== "granted") {
      const { status: asked } = await Notifications.requestPermissionsAsync();
      status = asked;
    }

    if (status !== "granted") return null;

    // Android channel
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("reminders", {
        name: "Reminders",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#67E8F9",
        sound: "default",
      });
    }

    // Get token — uses your EAS projectId from app.json
    const { data: token } = await Notifications.getExpoPushTokenAsync({
      projectId: "ebaf6ddf-ebac-45d8-a98a-a63eda5967ac",
    });

    await saveFcmToken(token);
    return token;
  } catch (e) {
    console.log("REGISTER NOTIF ERR:", e);
    return null;
  }
}

export async function saveFcmToken(token: string) {
  try {
    const saved = await AsyncStorage.getItem("loggedInUser");
    if (!saved) return;
    const me = JSON.parse(saved);

    const snap = await getDocs(
      query(collection(db, "users"), where("phone", "==", me.phone))
    );
    if (!snap.empty)
      await updateDoc(doc(db, "users", snap.docs[0].id), {
        fcmToken: token,
        tokenUpdatedAt: Date.now(),
      });
  } catch (e) { console.log("SAVE TOKEN ERR:", e); }
}

// ── send push via Expo API (free, no cloud functions) ────────────────────────
export async function sendPushNotification(
  expoPushToken: string,
  title: string,
  body: string,
  data?: Record<string, any>
) {
  if (!expoPushToken?.startsWith("ExponentPushToken")) return;

  try {
    await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to:        expoPushToken,
        sound:     "default",
        title,
        body,
        data:      data ?? {},
        priority:  "high",
        channelId: "reminders",
      }),
    });
  } catch (e) { console.log("SEND PUSH ERR:", e); }
}

// ── schedule LOCAL notification ───────────────────────────────────────────────
export async function scheduleReminderNotification(
  id: string,
  title: string,
  body: string,
  triggerDate: Date,
  repeatType: "none" | "daily" | "weekly" | "monthly" = "none"
): Promise<void> {
  try {
    if (triggerDate <= new Date()) return;

    // Cancel existing with same id (used as identifier)
    await cancelNotification(id);

    if (repeatType === "daily") {
      await Notifications.scheduleNotificationAsync({
        identifier: id,
        content: { title, body, sound: "default", data: { reminderId: id } },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: triggerDate.getHours(),
          minute: triggerDate.getMinutes(),
        },
      });
    } else if (repeatType === "weekly") {
      await Notifications.scheduleNotificationAsync({
        identifier: id,
        content: { title, body, sound: "default", data: { reminderId: id } },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: triggerDate.getDay() + 1, // expo: 1=Sun
          hour: triggerDate.getHours(),
          minute: triggerDate.getMinutes(),
        },
      });
    } else if (repeatType === "monthly") {
      await Notifications.scheduleNotificationAsync({
        identifier: id,
        content: { title, body, sound: "default", data: { reminderId: id } },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
          day: triggerDate.getDate(),
          hour: triggerDate.getHours(),
          minute: triggerDate.getMinutes(),
        },
      });
    } else {
      await Notifications.scheduleNotificationAsync({
        identifier: id,
        content: { title, body, sound: "default", data: { reminderId: id } },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });
    }
  } catch (e) { console.log("SCHEDULE ERR:", e); }
}

// ── cancel ─────────────────────────────────────────────────────────────────────
export async function cancelNotification(id: string) {
  try { await Notifications.cancelScheduledNotificationAsync(id); } catch (_) {}
}

// ── listeners (call in _layout.tsx) ──────────────────────────────────────────
export function setupNotificationListeners(
  onReceive:  (n: Notifications.Notification) => void,
  onResponse: (r: Notifications.NotificationResponse) => void
) {
  const a = Notifications.addNotificationReceivedListener(onReceive);
  const b = Notifications.addNotificationResponseReceivedListener(onResponse);
  return () => { a.remove(); b.remove(); };
}
