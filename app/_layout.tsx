// app/_layout.tsx
import "../global.css";
import { Stack, router } from "expo-router";
import { useEffect, useState, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator, View } from "react-native";
import { useAuthStore } from "../hooks/useAuthStore";
import { registerForPushNotifications, setupNotificationListeners } from "../lib/notifications";

export default function RootLayout() {
  const { restoreAuth, isLoggedIn, isProfileCompleted } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const cleanupRef = useRef<(() => void) | null>(null);

  // ── RESTORE SESSION ──────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem("loggedInUser");
        if (!saved) { restoreAuth(false, false); return; }
        const parsed = JSON.parse(saved);
        restoreAuth(true, !!parsed.profileCompleted);
      } catch (_) {
        restoreAuth(false, false);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── PUSH NOTIFICATION SETUP (after login) ────────────────────────────────
  useEffect(() => {
    if (!isLoggedIn || !isProfileCompleted) return;

    // Register token (async, non-blocking)
    registerForPushNotifications();

    // Handle notification taps
    const cleanup = setupNotificationListeners(
      (_notification) => {
        // Notification received while app open — could show in-app banner here
      },
      (response) => {
        const data = response.notification.request.content.data as any;
        if (data?.convId) {
          router.push({
            pathname: "/contact-details",
            params: { conversationId: data.convId, name: data.senderName ?? "Contact", contactId: data.senderPhone ?? "" },
          });
        } else if (data?.reminderId) {
          router.push({ pathname: "/reminder-details", params: { id: data.reminderId } });
        }
      }
    );

    cleanupRef.current = cleanup;
    return () => cleanupRef.current?.();
  }, [isLoggedIn, isProfileCompleted]);

  // ── NAVIGATION ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (loading) return;
    if (!isLoggedIn)           { router.replace("/(auth)/login");           return; }
    if (!isProfileCompleted)   { router.replace("/(auth)/profile-setup");   return; }
    router.replace("/(tabs)/reminder");
  }, [loading, isLoggedIn, isProfileCompleted]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#020617]">
        <ActivityIndicator size="large" color="#67E8F9" />
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
