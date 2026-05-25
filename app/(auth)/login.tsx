import React, {
  useState,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { router } from "expo-router";

import { Ionicons } from "@expo/vector-icons";

import { useAuthStore } from "../../hooks/useAuthStore";

export default function LoginScreen() {
  
  const [phone, setPhone] =
  useState("");
  
  const { setPhone: setUserPhone } =
  useAuthStore();
  
  const handleContinue = () => {
    
    if (phone.trim().length !== 10) {
      
      alert(
        "Please enter valid 10 digit phone number"
      );
      
      return;
    }
    
    setUserPhone(phone);
    
    router.push(
      "/(auth)/otp"
    );
  };
  
  return (
    
    <SafeAreaView className="flex-1 bg-slate-950">

      {/* BACKGROUND BLOBS */}

      <View className="absolute top-[-50] left-[-50] h-72 w-72 rounded-full bg-blue-600/30" />

      <View className="absolute bottom-[50] h-80 w-80 rounded-full bg-indigo-500/20" />

      <View className="absolute top-[30%] right-[-20] h-60 w-60 rounded-full bg-cyan-500/20" />

      {/* MAIN */}

      <View className="flex-1 justify-center px-6 pt-12">

        <View className="rounded-[32px] border border-white/15 bg-white/10 p-6">

          {/* LOGO */}

          <View className="items-center">

            <View className="h-24 w-24 items-center justify-center rounded-full border border-white/30 bg-cyan-500">

              <Ionicons
                name="notifications"
                size={42}
                color="white"
              />

            </View>

            <Text className="mt-5 text-3xl font-extrabold text-white">

              Friendly Reminder

            </Text>

            <Text className="mt-2 text-center text-sm text-slate-300">

              Stay connected with friends and never miss reminders

            </Text>

          </View>

          {/* INPUT */}

          <View className="mt-10">

            <Text className="mb-2 text-xs font-bold uppercase text-slate-300">

              Phone Number

            </Text>

            <View className="flex-row items-center rounded-2xl border border-white/20 bg-white/5 px-4">

              <Text className="mr-2 text-base font-semibold text-white">

                +91

              </Text>

              <TextInput
                placeholder="Enter phone number"
                keyboardType="phone-pad"
                maxLength={10}
                value={phone}
                onChangeText={setPhone}
                className="flex-1 py-4 text-base text-white"
                placeholderTextColor="rgba(255,255,255,0.4)"
              />

            </View>

            {/* BUTTON */}

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleContinue}
              className="mt-6 items-center rounded-2xl bg-cyan-500 py-4"
            >

              <Text className="text-base font-bold text-white">

                Continue

              </Text>

            </TouchableOpacity>

            {/* TEST INFO */}

            <Text className="mt-4 text-center text-xs text-cyan-300">

              Demo OTP will be: 123456

            </Text>

          </View>

        </View>

        {/* FOOTER */}

        <View className="mt-8">

          <Text className="text-center text-xs text-slate-500">

            Made with 💙 by Friendly Reminder

          </Text>

        </View>

      </View>

    </SafeAreaView>
  );
}