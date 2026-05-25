import React, {
  useState,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";

import { SafeAreaView }
from "react-native-safe-area-context";

import { router }
from "expo-router";

import { Ionicons }
from "@expo/vector-icons";

import {
  useAuthStore,
} from "../../hooks/useAuthStore";

import {
  useUserStore,
} from "../../hooks/useUserStore";

export default function
ProfileSetupScreen() {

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

  const {
    phone,
  } = useAuthStore();

  const {
    setUser,
  } = useUserStore();

  const handleContinue =
    () => {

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

    setUser({

      uid:
        Date.now().toString(),

      phone,

      name,

      username,

      email,

      bio,

      city,
    });

    router.replace(
      "/(tabs)/reminder"
    );
  };

  return (

    <SafeAreaView
      className="flex-1 bg-slate-950"
    >

      {/* BG */}

      <View
        className="absolute top-[-50] left-[-50] h-72 w-72 rounded-full bg-blue-600/30"
      />

      <View
        className="absolute bottom-[50] h-80 w-80 rounded-full bg-indigo-500/20"
      />

      <View
        className="absolute top-[30%] right-[-20] h-60 w-60 rounded-full bg-cyan-500/20"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 50,
        }}
      >

        <View
          className="flex-1 justify-center px-6 pt-12"
        >

          {/* CARD */}

          <View
            className="rounded-[32px] border border-white/15 bg-white/10 p-6"
          >

            {/* TOP */}

            <View className="items-center">

              <View
                className="h-24 w-24 items-center justify-center rounded-full bg-cyan-500"
              >

                <Ionicons
                  name="person"
                  size={42}
                  color="white"
                />

              </View>

              <Text
                className="mt-5 text-3xl font-extrabold text-white"
              >

                Profile Setup

              </Text>

              <Text
                className="mt-2 text-center text-sm text-slate-300"
              >

                Complete your profile
                to continue

              </Text>

            </View>

            {/* INPUTS */}

            <View className="mt-10">

              {/* NAME */}

              <Text
                className="mb-2 text-xs font-bold uppercase text-slate-300"
              >

                Full Name

              </Text>

              <View
                className="mb-5 rounded-2xl border border-white/20 bg-white/5 px-4"
              >

                <TextInput
                  placeholder="Enter full name"
                  value={name}
                  onChangeText={setName}
                  className="py-4 text-base text-white"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />

              </View>

              {/* USERNAME */}

              <Text
                className="mb-2 text-xs font-bold uppercase text-slate-300"
              >

                Username

              </Text>

              <View
                className="mb-5 rounded-2xl border border-white/20 bg-white/5 px-4"
              >

                <TextInput
                  placeholder="@username"
                  value={username}
                  onChangeText={setUsername}
                  className="py-4 text-base text-white"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />

              </View>

              {/* EMAIL */}

              <Text
                className="mb-2 text-xs font-bold uppercase text-slate-300"
              >

                Email

              </Text>

              <View
                className="mb-5 rounded-2xl border border-white/20 bg-white/5 px-4"
              >

                <TextInput
                  placeholder="Enter email"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  className="py-4 text-base text-white"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />

              </View>

              {/* CITY */}

              <Text
                className="mb-2 text-xs font-bold uppercase text-slate-300"
              >

                City

              </Text>

              <View
                className="mb-5 rounded-2xl border border-white/20 bg-white/5 px-4"
              >

                <TextInput
                  placeholder="Enter city"
                  value={city}
                  onChangeText={setCity}
                  className="py-4 text-base text-white"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                />

              </View>

              {/* BIO */}

              <Text
                className="mb-2 text-xs font-bold uppercase text-slate-300"
              >

                Bio

              </Text>

              <View
                className="rounded-2xl border border-white/20 bg-white/5 px-4"
              >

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

              <View
                className="mt-5 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 p-4"
              >

                <Text
                  className="text-xs uppercase text-cyan-300"
                >

                  Verified Phone

                </Text>

                <Text
                  className="mt-1 text-base font-bold text-white"
                >

                  +91 {phone}

                </Text>

              </View>

              {/* BUTTON */}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleContinue}
                className="mt-8 items-center rounded-2xl bg-cyan-500 py-4"
              >

                <Text
                  className="text-base font-bold text-white"
                >

                  Continue

                </Text>

              </TouchableOpacity>

            </View>

          </View>

          {/* FOOTER */}

          <View className="mt-8">

            <Text
              className="text-center text-xs text-slate-500"
            >

              Made with 💙 for friendly connections

            </Text>

          </View>

        </View>

      </ScrollView>

    </SafeAreaView>
  );
}
