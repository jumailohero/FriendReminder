import React, {
  useState,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
} from "react-native";

import { SafeAreaView }
from "react-native-safe-area-context";

import { router }
from "expo-router";

import { Ionicons }
from "@expo/vector-icons";

import AsyncStorage
from "@react-native-async-storage/async-storage";

import {
  useAuthStore,
} from "../../hooks/useAuthStore";

export default function
OtpScreen() {

  const [otp, setOtp] =
    useState("");

  const {
    phone,
    login,
  } = useAuthStore();

  const handleVerifyOtp =
    async () => {

      if (otp !== "123456") {

        alert(
          "Invalid OTP\nUse: 123456"
        );

        return;
      }

      try {

        await AsyncStorage.setItem(
          "loggedInUser",

          JSON.stringify({
            phone,
          })
        );

        login();

        router.replace(
          "/(auth)/profile-setup"
        );

      } catch (error) {

        console.log(error);
      }
    };

  return (

    <SafeAreaView
      className="flex-1 bg-slate-950"
    >

      {/* BG */}

      <View
        className="absolute top-[-80] left-[-80] h-80 w-80 rounded-full bg-blue-600/30"
      />

      <View
        className="absolute top-[35%] right-[-60] h-72 w-72 rounded-full bg-cyan-500/20"
      />

      <View
        className="absolute bottom-[5%] left-[-40] h-64 w-64 rounded-full bg-indigo-500/20"
      />

      <View
        className="flex-1 justify-center px-6"
      >

        {/* BACK BUTTON */}

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() =>
            router.back()
          }
          className="absolute left-6 top-14 h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10"
        >

          <Ionicons
            name="arrow-back"
            size={24}
            color="white"
          />

        </TouchableOpacity>

        {/* CARD */}

        <View
          className="mt-12 rounded-[32px] border border-white/15 bg-white/10 p-6"
        >

          {/* TOP */}

          <View className="items-center">

            <View
              className="h-24 w-24 items-center justify-center rounded-full bg-cyan-500"
            >

              <Ionicons
                name="shield-checkmark"
                size={46}
                color="white"
              />

            </View>

            <Text
              className="mt-5 text-3xl font-extrabold text-white"
            >

              Verify OTP

            </Text>

            <Text
              className="mt-2 text-center text-sm text-slate-300"
            >

              OTP sent to +91 {phone}

            </Text>

          </View>

          {/* INPUT */}

          <View className="mt-10">

            <Text
              className="mb-2 text-xs font-bold uppercase text-slate-400"
            >

              OTP Code

            </Text>

            <View
              className="rounded-2xl border border-white/20 bg-white/5 px-4"
            >

              <TextInput
                placeholder="123456"
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
                className="py-4 text-center text-2xl font-black tracking-[12px] text-white"
                placeholderTextColor="rgba(255,255,255,0.25)"
              />

            </View>

            {/* VERIFY BUTTON */}

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={
                handleVerifyOtp
              }
              className="mt-6 items-center rounded-2xl bg-cyan-500 py-4"
            >

              <Text
                className="text-base font-bold text-white"
              >

                Verify OTP

              </Text>

            </TouchableOpacity>

            {/* DEMO */}

            <Text
              className="mt-4 text-center text-xs text-cyan-300"
            >

              Demo OTP: 123456

            </Text>

          </View>

        </View>

      </View>

    </SafeAreaView>
  );
}