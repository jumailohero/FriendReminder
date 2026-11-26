import React, {
  useState,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  router,
} from "expo-router";

import {
  Ionicons,
} from "@expo/vector-icons";

import AsyncStorage
from "@react-native-async-storage/async-storage";

import {
  doc,
  setDoc,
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

export default function
ProfileSetupScreen() {

  // ======================
  // STATES
  // ======================

  const [loading, setLoading] =
    useState(false);

  const [name, setName] =
    useState("");

  const [username, setUsername] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [bio, setBio] =
    useState("");

  const [city, setCity] =
    useState("");

  // ======================
  // STORES
  // ======================

  const {
    phone,
    completeProfile,
  } = useAuthStore();

  const {
    setUser,
  } = useUserStore();

  // ======================
  // CONTINUE
  // ======================

  const handleContinue =
    async () => {

      // STOP MULTIPLE CLICKS

      if (loading) {

        return;
      }

      // VALIDATION

      if (!name.trim()) {

        alert(
          "Please enter your name"
        );

        return;
      }

      if (!username.trim()) {

        alert(
          "Please enter username"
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

        const existingUser =
          await getDoc(
            userRef
          );

        // ======================
        // USER DATA
        // ======================

        const userData = {

          uid: phone,

          phone,

          name,

          username,

          email,

          bio,

          city,

          friends: [],

          friendRequests: [],

          sentRequests: [],

          groups: [],

          isOnline: true,

          lastSeen:
            Date.now(),
        };

        // ======================
        // SAVE ONLY IF NEW
        // ======================

        if (
          !existingUser.exists()
        ) {

          await setDoc(
            userRef,
            userData
          );
        }

        // ======================
        // LOCAL STORE
        // ======================

        setUser(userData);

        // ======================
        // STORAGE
        // ======================

        await AsyncStorage.setItem(

          "loggedInUser",

          JSON.stringify({

            phone,

            profileCompleted: true,
          })
        );

        // ======================
        // AUTH STATE
        // ======================

        completeProfile();

        // ======================
        // NAVIGATE
        // ======================

        router.replace(
          "/(tabs)/reminder"
        );

      } catch (error) {

        console.log(
          "PROFILE ERROR:",
          error
        );

        alert(
          "Error saving profile"
        );

      } finally {

        setLoading(false);
      }
    };

  return (

    <SafeAreaView
      className="flex-1 bg-[#020617]"
    >

      {/* BG */}

      <View className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-blue-500/20" />

      <View className="absolute bottom-0 -right-20 h-72 w-72 rounded-full bg-cyan-400/10" />

      <View className="absolute top-[35%] right-[-40] h-64 w-64 rounded-full bg-indigo-500/20" />

      <ScrollView
        showsVerticalScrollIndicator={
          false
        }

        contentContainerStyle={{
          paddingBottom: 60,
        }}
      >

        <View className="px-6 pt-12">

          {/* CARD */}

          <View className="overflow-hidden rounded-[35px] border border-white/10 bg-white/10 p-6">

            {/* TOP */}

            <View className="items-center">

              <View className="h-24 w-24 items-center justify-center rounded-full bg-cyan-500">

                <Ionicons
                  name="person"
                  size={42}
                  color="white"
                />

              </View>

              <Text className="mt-5 text-3xl font-extrabold text-white">

                Profile Setup

              </Text>

              <Text className="mt-2 text-center text-sm text-slate-300">

                Complete your profile
                to continue

              </Text>

            </View>

            {/* FORM */}

            <View className="mt-10">

              {/* NAME */}

              <Text className="mb-2 text-xs font-bold uppercase text-slate-300">

                Full Name

              </Text>

              <View className="mb-5 rounded-2xl border border-white/20 bg-white/5 px-4">

                <TextInput
                  placeholder="Enter full name"
                  value={name}
                  onChangeText={setName}
                  className="py-4 text-base text-white"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />

              </View>

              {/* USERNAME */}

              <Text className="mb-2 text-xs font-bold uppercase text-slate-300">

                Username

              </Text>

              <View className="mb-5 rounded-2xl border border-white/20 bg-white/5 px-4">

                <TextInput
                  placeholder="@username"
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  className="py-4 text-base text-white"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />

              </View>

              {/* EMAIL */}

              <Text className="mb-2 text-xs font-bold uppercase text-slate-300">

                Email

              </Text>

              <View className="mb-5 rounded-2xl border border-white/20 bg-white/5 px-4">

                <TextInput
                  placeholder="Enter email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="py-4 text-base text-white"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />

              </View>

              {/* CITY */}

              <Text className="mb-2 text-xs font-bold uppercase text-slate-300">

                City

              </Text>

              <View className="mb-5 rounded-2xl border border-white/20 bg-white/5 px-4">

                <TextInput
                  placeholder="Enter city"
                  value={city}
                  onChangeText={setCity}
                  className="py-4 text-base text-white"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />

              </View>

              {/* BIO */}

              <Text className="mb-2 text-xs font-bold uppercase text-slate-300">

                Bio

              </Text>

              <View className="rounded-2xl border border-white/20 bg-white/5 px-4">

                <TextInput
                  placeholder="Tell something about yourself..."
                  value={bio}
                  onChangeText={setBio}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  className="py-4 text-base text-white"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />

              </View>

              {/* PHONE */}

              <View className="mt-5 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4">

                <Text className="text-xs uppercase text-cyan-300">

                  Verified Phone

                </Text>

                <Text className="mt-1 text-base font-bold text-white">

                  +91 {phone}

                </Text>

              </View>

              {/* BUTTON */}

              <TouchableOpacity
                activeOpacity={0.8}
                disabled={loading}
                onPress={handleContinue}

                className={`mt-8 items-center rounded-2xl py-4 ${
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

                  <Text className="text-base font-bold text-white">

                    Continue

                  </Text>
                )}

              </TouchableOpacity>

            </View>

          </View>

        </View>

      </ScrollView>

    </SafeAreaView>
  );
}