import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  Alert,
} from "react-native";

import AsyncStorage
from "@react-native-async-storage/async-storage";

import { SafeAreaView }
from "react-native-safe-area-context";

import { BlurView }
from "expo-blur";

import { Ionicons }
from "@expo/vector-icons";

import { router }
from "expo-router";

import {
  useAuthStore,
} from "../../hooks/useAuthStore";

import {
  useUserStore,
} from "../../hooks/useUserStore";

export default function
SettingsScreen() {

  const { logout } =
    useAuthStore();

  const { user } =
    useUserStore();

  const handleLogout =
    async () => {

      Alert.alert(
        "Logout",
        "Are you sure?",

        [
          {
            text: "Cancel",
            style: "cancel",
          },

          {
            text: "Logout",

            style:
              "destructive",

            onPress:
              async () => {

                await AsyncStorage.removeItem(
                  "loggedInUser"
                );

                logout();

                router.replace(
                  "/(auth)/login"
                );
              },
          },
        ]
      );
    };

  return (

    <SafeAreaView
      className="flex-1 bg-[#020617]"
    >

      <View className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-blue-500/20" />

      <View className="absolute bottom-0 -right-20 h-72 w-72 rounded-full bg-cyan-400/10" />

      <View className="px-6 pt-10">

        <Text className="text-4xl font-bold text-white">

          Settings

        </Text>

        <Text className="mt-2 text-slate-400">

          Manage your account

        </Text>

        {/* PROFILE */}

        <BlurView
          intensity={60}
          tint="dark"
          className="mt-8 rounded-[30px] border border-white/10 bg-white/10 p-6"
        >

          <View className="items-center">

            <View className="h-24 w-24 items-center justify-center rounded-full bg-cyan-500">

              <Ionicons
                name="person"
                size={42}
                color="white"
              />

            </View>

            <Text className="mt-4 text-2xl font-bold text-white">

              {user?.name || "User"}

            </Text>

            <Text className="mt-1 text-slate-400">

              +91 {user?.phone}

            </Text>

          </View>

        </BlurView>

        {/* LOGOUT */}

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleLogout}
          className="mt-8"
        >

          <BlurView
            intensity={60}
            tint="dark"
            className="flex-row items-center rounded-3xl border border-red-500/20 bg-red-500/10 p-5"
          >

            <Ionicons
              name="log-out-outline"
              size={24}
              color="#F87171"
            />

            <Text className="ml-4 text-lg font-bold text-red-400">

              Logout

            </Text>

          </BlurView>

        </TouchableOpacity>

      </View>

    </SafeAreaView>
  );
}