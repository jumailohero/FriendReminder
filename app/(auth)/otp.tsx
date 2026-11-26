import React, {
  useState,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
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

import AsyncStorage
from "@react-native-async-storage/async-storage";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import {
  db,
} from "../../lib/firebase";

import {
  useAuthStore,
} from "../../hooks/useAuthStore";

import {
  useUserStore,
} from "../../hooks/useUserStore";

export default function OtpScreen() {

  // ======================
  // STATES
  // ======================

  const [otp, setOtp] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  // ======================
  // STORES
  // ======================

  const {
    login,
    phone,
    completeProfile,
  } = useAuthStore();

  const {
    setUser,
  } = useUserStore();

  // ======================
  // VERIFY OTP
  // ======================

  const handleVerify =
    async () => {

      // STOP MULTIPLE CLICKS

      if (loading) {

        return;
      }

      // OTP CHECK

      if (
        otp !== "123456"
      ) {

        alert(
          "Demo OTP: 123456"
        );

        return;
      }

      try {

        setLoading(true);

        // ======================
        // CHECK EXISTING USER
        // ======================

        const userRef =
          doc(
            db,
            "users",
            phone
          );

        const userSnap =
          await getDoc(
            userRef
          );

        // ======================
        // OLD USER
        // ======================

        if (
          userSnap.exists()
        ) {

          const userData =
            userSnap.data();

          // SAVE USER STORE

          setUser(
            userData as any
          );

          // SAVE STORAGE

          await AsyncStorage.setItem(

            "loggedInUser",

            JSON.stringify({

              phone,

              profileCompleted: true,
            })
          );

          // AUTH

          login();

          completeProfile();

          // NAVIGATE

          router.replace(
            "/(tabs)/reminder"
          );

          return;
        }

        // ======================
        // NEW USER
        // ======================

        await AsyncStorage.setItem(

          "loggedInUser",

          JSON.stringify({

            phone,

            profileCompleted: false,
          })
        );

        login();

        router.replace(
          "/(auth)/profile-setup"
        );

      } catch (error) {

        console.log(
          "OTP ERROR:",
          error
        );

        alert(
          "Something went wrong"
        );

      } finally {

        setLoading(false);
      }
    };

  return (

    <SafeAreaView
      className="flex-1 bg-slate-950"
    >

      {/* BG */}

      <View className="absolute top-[-100] left-[-100] h-80 w-80 rounded-full bg-cyan-500/20" />

      <View className="absolute bottom-[-100] right-[-100] h-80 w-80 rounded-full bg-blue-500/20" />

      {/* CONTENT */}

      <View className="flex-1 justify-center px-6">

        <BlurView
          intensity={70}
          tint="dark"

          className="rounded-[40px] border border-white/10 bg-white/10 p-6"
        >

          {/* TOP */}

          <View className="items-center">

            <View className="h-24 w-24 items-center justify-center rounded-full bg-cyan-500">

              <Ionicons
                name="shield-checkmark"
                size={45}
                color="white"
              />

            </View>

            <Text className="mt-6 text-3xl font-bold text-white">

              Verify OTP

            </Text>

            <Text className="mt-2 text-slate-300">

              OTP sent to +91 {phone}

            </Text>

          </View>

          {/* OTP INPUT */}

          <TextInput
            value={otp}

            onChangeText={setOtp}

            keyboardType="number-pad"

            maxLength={6}

            placeholder="123456"

            placeholderTextColor="#94A3B8"

            className="mt-10 rounded-2xl border border-white/10 bg-white/5 px-5 py-5 text-center text-2xl font-bold tracking-[10px] text-white"
          />

          {/* VERIFY BUTTON */}

          <TouchableOpacity
            activeOpacity={0.85}

            disabled={loading}

            onPress={handleVerify}

            className={`mt-8 rounded-2xl py-5 ${
              loading
                ? "bg-cyan-700"
                : "bg-cyan-500"
            }`}
          >

            {loading ? (

              <ActivityIndicator
                color="white"
              />

            ) : (

              <Text className="text-center text-lg font-bold text-white">

                Verify OTP

              </Text>
            )}

          </TouchableOpacity>

          {/* DEMO OTP */}

          <Text className="mt-5 text-center text-cyan-300">

            Demo OTP: 123456

          </Text>

        </BlurView>

      </View>

    </SafeAreaView>
  );
}