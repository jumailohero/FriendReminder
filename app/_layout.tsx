import "../global.css";
import { Stack, router } from "expo-router";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuthStore } from "../hooks/useAuthStore";

export default function RootLayout() {
  // 1. Maniye ki aapke store mein ek 'isAuthenticated' state hai
  const { login, isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(true);

  // Auth check karne ke liye effect
  useEffect(() => {
    const checkLogin = async () => {
      try {
        const user = await AsyncStorage.getItem("loggedInUser");
        if (user) {
          login(); // Isse aapke store ki state (isAuthenticated) true ho jayegi
        }
      } catch (error) {
        console.log("Auth storage error:", error);
      } finally {
        setLoading(false);
      }
    };

    checkLogin();
  }, []);

  // Navigation ko handle karne ke liye alag effect, jab layout completely ready ho
  useEffect(() => {
    if (loading) return;

    if (isAuthenticated) {
      router.replace("/(tabs)/reminder");
    } else {
      // Agar user logged in nahi hai, toh use login screen par bhejein
      router.replace("/login"); 
    }
  }, [loading, isAuthenticated]);

  // Jab tak storage check ho raha hai, tab tak splash ya blank dikhayein
  if (loading) {
    return null; // Aap yahan ActivityIndicator ya Splash Screen bhi laga sakte hain
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
