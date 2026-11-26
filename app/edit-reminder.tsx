import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { BlurView } from "expo-blur";

import { Ionicons } from "@expo/vector-icons";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import { useReminderStore } from "../hooks/useReminderStore";

export default function EditReminderScreen() {

  const { id } =
    useLocalSearchParams();

  const {
    reminders,
    updateReminder,
  } = useReminderStore();

  const [title, setTitle] =
    useState("");

  // LOAD EXISTING DATA

  useEffect(() => {

    const reminder =
      reminders.find(
        (item) =>
          item.id === id
      );

    if (reminder) {

      setTitle(
        reminder.title
      );
    }

  }, [id, reminders]);

  // SAVE

  const handleUpdate =
    async () => {

      if (
        !title.trim()
      ) {

        Alert.alert(
          "Error",
          "Please enter reminder"
        );

        return;
      }

      await updateReminder(
        String(id),
        title
      );

      Alert.alert(
        "Success",
        "Reminder updated"
      );

      router.back();
    };

  return (

    <SafeAreaView className="flex-1 bg-[#020617]">

      {/* BG */}

      <View className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-cyan-500/20" />

      <View className="absolute bottom-0 -right-20 h-72 w-72 rounded-full bg-blue-500/10" />

      {/* HEADER */}

      <View className="flex-row items-center px-6 pt-5">

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/reminder");
    }
  }}
        >

          <BlurView
            intensity={40}
            tint="dark"
            className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/10"
          >

            <Ionicons
              name="arrow-back"
              size={24}
              color="white"
            />

          </BlurView>

        </TouchableOpacity>

        <Text className="ml-5 text-3xl font-bold text-white">

          Edit Reminder

        </Text>

      </View>

      {/* CONTENT */}

      <View className="px-6 pt-10">

        <BlurView
          intensity={50}
          tint="dark"
          className="overflow-hidden rounded-[35px] border border-white/10 bg-white/10 p-6"
        >

          {/* TITLE */}

          <Text className="mb-3 text-sm font-semibold text-slate-300">

            Reminder Text

          </Text>

          <TextInput
            value={title}
            onChangeText={
              setTitle
            }
            placeholder="Edit reminder..."
            placeholderTextColor="#94A3B8"
            multiline
            className="h-40 rounded-3xl border border-white/10 bg-white/5 px-5 py-5 text-white"
            textAlignVertical="top"
          />

          {/* SAVE BUTTON */}

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={
              handleUpdate
            }
            className="mt-8 overflow-hidden rounded-3xl"
          >

            <BlurView
              intensity={70}
              tint="dark"
              className="items-center justify-center border border-cyan-400/20 bg-cyan-400/10 py-5"
            >

              <Text className="text-lg font-bold text-cyan-300">

                Save Changes

              </Text>

            </BlurView>

          </TouchableOpacity>

        </BlurView>

      </View>

    </SafeAreaView>
  );
}