import React from "react";

import {
  View,
  Text,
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

export default function ReminderDetailsScreen() {

  const { id } =
    useLocalSearchParams();

  const {
    reminders,
    deleteReminder,
    toggleReminderStatus,
  } = useReminderStore();

  const reminder =
    reminders.find(
      (item) =>
        item.id === id
    );

  // NOT FOUND

  if (!reminder) {

    return (

      <SafeAreaView className="flex-1 items-center justify-center bg-[#020617]">

        <Text className="text-lg text-white">

          Reminder not found

        </Text>

      </SafeAreaView>
    );
  }

  // DELETE

  const handleDelete =
    () => {

      Alert.alert(
        "Delete Reminder",
        "Are you sure?",

        [
          {
            text: "Cancel",
            style: "cancel",
          },

          {
            text: "Delete",

            style:
              "destructive",

            onPress:
              async () => {

                await deleteReminder(
                  reminder.id
                );

                router.back();
              },
          },
        ]
      );
    };

  // TOGGLE STATUS

  const handleToggle =
    async () => {

      await toggleReminderStatus(
        reminder.id
      );
    };

  return (

    <SafeAreaView className="flex-1 bg-[#020617]">

      {/* BG */}

      <View className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-cyan-500/20" />

      <View className="absolute bottom-0 -right-20 h-72 w-72 rounded-full bg-blue-500/10" />

      {/* HEADER */}

      <View className="flex-row items-center justify-between px-6 pt-5">

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() =>
            router.back()
          }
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

        <TouchableOpacity
          activeOpacity={0.7}

          onPress={() =>
            router.push({
              pathname:
                "/edit-reminder",

              params: {
                id: reminder.id,
              },
            })
          }
        >

          <BlurView
            intensity={40}
            tint="dark"
            className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-cyan-400/20 bg-cyan-400/10"
          >

            <Ionicons
              name="create-outline"
              size={24}
              color="#22D3EE"
            />

          </BlurView>

        </TouchableOpacity>

      </View>

      {/* CONTENT */}

      <View className="px-6 pt-10">

        <BlurView
          intensity={60}
          tint="dark"
          className={`overflow-hidden rounded-[35px] border ${reminder.color} bg-white/10 p-6`}
        >

          {/* ICON */}

          <View className="h-20 w-20 items-center justify-center rounded-full bg-white/10">

            <Ionicons
              name={
                reminder.status ===
                "done"

                  ? "checkmark-done"

                  : "alarm-outline"
              }

              size={38}
              color="white"
            />

          </View>

          {/* TITLE */}

          <Text className="mt-6 text-3xl font-bold text-white">

            {reminder.title}

          </Text>

          {/* STATUS */}

          <View
            className={`mt-5 self-start rounded-full px-4 py-2 ${
              reminder.status ===
              "done"

                ? "bg-emerald-400/10"

                : "bg-red-400/10"
            }`}
          >

            <Text
              className={`font-semibold ${
                reminder.status ===
                "done"

                  ? "text-emerald-300"

                  : "text-red-300"
              }`}
            >

              {reminder.status}

            </Text>

          </View>

          {/* INFO */}

          <View className="mt-8">

            <Text className="text-sm text-slate-400">

              Sender

            </Text>

            <Text className="mt-1 text-lg text-white">

              {reminder.sender}

            </Text>

          </View>

          <View className="mt-6">

            <Text className="text-sm text-slate-400">

              Receiver

            </Text>

            <Text className="mt-1 text-lg text-white">

              {reminder.receiver}

            </Text>

          </View>

          <View className="mt-6">

            <Text className="text-sm text-slate-400">

              Reminder Type

            </Text>

            <Text className="mt-1 text-lg text-cyan-300">

              {reminder.type ===
              "self"

                ? "Self Reminder"

                : "Tagged Reminder"}

            </Text>

          </View>

          <View className="mt-6">

            <Text className="text-sm text-slate-400">

              Time

            </Text>

            <Text className="mt-1 text-lg text-white">

              {reminder.time}

            </Text>

          </View>

          {/* BUTTONS */}

          <View className="mt-10 flex-row justify-between">

            {/* TOGGLE */}

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={
                handleToggle
              }
              className="w-[48%]"
            >

              <BlurView
                intensity={70}
                tint="dark"
                className="items-center justify-center overflow-hidden rounded-3xl border border-cyan-400/20 bg-cyan-400/10 py-5"
              >

                <Text className="font-bold text-cyan-300">

                  Mark as{" "}

                  {reminder.status ===
                  "done"

                    ? "Pending"

                    : "Done"}

                </Text>

              </BlurView>

            </TouchableOpacity>

            {/* DELETE */}

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={
                handleDelete
              }
              className="w-[48%]"
            >

              <BlurView
                intensity={70}
                tint="dark"
                className="items-center justify-center overflow-hidden rounded-3xl border border-red-400/20 bg-red-400/10 py-5"
              >

                <Text className="font-bold text-red-300">

                  Delete

                </Text>

              </BlurView>

            </TouchableOpacity>

          </View>

        </BlurView>

      </View>

    </SafeAreaView>
  );
}