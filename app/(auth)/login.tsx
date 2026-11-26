import React, {
  useState,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  BlurView,
} from "expo-blur";

import {
  Ionicons,
} from "@expo/vector-icons";

import {
  router,
} from "expo-router";

import {
  useAuthStore,
} from "../../hooks/useAuthStore";

export default function LoginScreen() {

  const [phone, setPhone] =
    useState("");

  const {
    setPhone: setUserPhone,
  } = useAuthStore();

  const handleContinue =
    () => {

      if (
        phone.length !== 10
      ) {

        alert(
          "Enter valid phone number"
        );

        return;
      }

      setUserPhone(phone);

      router.push(
        "/(auth)/otp"
      );
    };

  return (

    <SafeAreaView
      className="flex-1 bg-slate-950"
    >

      {/* BG */}

      <View className="absolute top-[-100] left-[-100] h-80 w-80 rounded-full bg-cyan-500/20" />

      <View className="absolute bottom-[-100] right-[-100] h-80 w-80 rounded-full bg-blue-500/20" />

      <View className="flex-1 justify-center px-6">

        <BlurView
          intensity={70}
          tint="dark"
          className="rounded-[40px] border border-white/10 bg-white/10 p-6"
        >

          <View className="items-center">

            <View className="h-28 w-28 items-center justify-center rounded-full bg-cyan-500">

              <Ionicons
                name="chatbubbles"
                size={50}
                color="white"
              />

            </View>

            <Text className="mt-6 text-4xl font-extrabold text-white">

              Friendly Reminder

            </Text>

            <Text className="mt-3 text-center text-slate-300">

              Connect with friends using smart reminders

            </Text>

          </View>

          <Text className="mb-3 mt-10 text-sm font-bold uppercase text-slate-300">

            Phone Number

          </Text>

          <View className="rounded-2xl border border-white/10 bg-white/5 px-5">

            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="9876543210"
              placeholderTextColor="#94A3B8"
              className="py-5 text-lg text-white"
            />

          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleContinue}
            className="mt-8 rounded-2xl bg-cyan-500 py-5"
          >

            <Text className="text-center text-lg font-bold text-white">

              Continue

            </Text>

          </TouchableOpacity>

        </BlurView>

      </View>

    </SafeAreaView>
  );
}