import { Tabs } from "expo-router";

import { Ionicons } from "@expo/vector-icons";

import { BlurView } from "expo-blur";

import {
  TouchableOpacity,
  View,
} from "react-native";

export default function TabLayout() {

  return (
    <Tabs
      screenOptions={{
        headerShown: true,

        // ===== HEADER =====

        headerStyle: {
          backgroundColor: "#020617",
        },

        headerTitleStyle: {
          color: "white",
          fontSize: 30,
          fontWeight: "700",
        },

        headerTintColor: "white",

        headerShadowVisible: false,

        // ===== NOTIFICATION ICON =====

        headerRight: () => (
          <TouchableOpacity
            activeOpacity={0.7}
            className="mr-5"
          >

            <View className="relative">

              {/* Bell Icon */}

              <Ionicons
                name="notifications-outline"
                size={28}
                color="white"
              />

              {/* Red Dot */}

              <View className="absolute right-0 top-0 h-3 w-3 rounded-full border border-[#020617] bg-red-500" />
            </View>
          </TouchableOpacity>
        ),

        // ===== TAB COLORS =====

        tabBarActiveTintColor:
          "#38BDF8",

        tabBarInactiveTintColor:
          "#94A3B8",

        // ===== TAB BAR STYLE =====

        tabBarStyle: {
          position: "absolute",

          bottom: 35,

          left: 18,

          right: 18,

          height: 68,

          borderTopWidth: 0,

          elevation: 0,

          backgroundColor:
            "transparent",
        },

        // ===== LABEL HIDE =====

        tabBarShowLabel: false,

        // ===== GLASS BG =====

        tabBarBackground: () => (
          <BlurView
            tint="dark"
            intensity={100}
            className="flex-1 overflow-hidden rounded-[50px] border border-white/15 bg-[#0F172A]/90"
          />
        ),

        // ===== SCREEN BG =====

        sceneStyle: {
          backgroundColor:
            "#020617",
        },
      }}
    >

      {/* ===== REMINDER ===== */}

      <Tabs.Screen
        name="reminder"
        options={{

          // IMPORTANT FIX
          headerShown: false,

          title: "Reminder",

          tabBarIcon: ({
            color,
            focused,
          }) => (
            <View
              className={`mt-9 items-center justify-center rounded-full ${
                focused
                  ? "h-12 w-12 bg-sky-500/20"
                  : "h-11 w-11"
              }`}
            >

              <Ionicons
                name={
                  focused
                    ? "alarm"
                    : "alarm-outline"
                }
                size={24}
                color={color}
              />
            </View>
          ),
        }}
      />

      {/* ===== CONTACTS ===== */}

      <Tabs.Screen
        name="contacts"
        options={{
          headerShown: false,
          title: "Contacts",

          tabBarIcon: ({
            color,
            focused,
          }) => (
            <View
              className={`mt-9 items-center justify-center rounded-full ${
                focused
                  ? "h-12 w-12 bg-sky-500/20"
                  : "h-11 w-11"
              }`}
            >

              <Ionicons
                name={
                  focused
                    ? "people"
                    : "people-outline"
                }
                size={24}
                color={color}
              />
            </View>
          ),
        }}
      />

      {/* ===== SETTINGS ===== */}

      <Tabs.Screen
        name="settings"
        options={{
          headerShown: false,
          title: "Settings",

          tabBarIcon: ({
            color,
            focused,
          }) => (
            <View
              className={`mt-9 items-center justify-center rounded-full ${
                focused
                  ? "h-12 w-12 bg-sky-500/20"
                  : "h-11 w-11"
              }`}
            >

              <Ionicons
                name={
                  focused
                    ? "settings"
                    : "settings-outline"
                }
                size={24}
                color={color}
              />
            </View>
          ),
        }}
      />

      {/* ===== HIDDEN ADD SCREEN ===== */}

      <Tabs.Screen
        name="add"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}