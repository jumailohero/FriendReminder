import React, {
  useMemo,
  useState,
  useEffect,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { BlurView } from "expo-blur";

import { Ionicons } from "@expo/vector-icons";

import { router } from "expo-router";

import { useReminderStore } from "../../hooks/useReminderStore";

export default function ReminderScreen() {

  const {
    reminders,
    toggleReminderStatus,
    deleteReminder,
    fetchReminders,
  } = useReminderStore();

  const [search, setSearch] =
    useState("");

  const [filter, setFilter] =
    useState("latest");

  useEffect(() => {

    fetchReminders();

  }, []);

  const filteredData =
    useMemo(() => {

      let data = reminders;

      if (search.trim()) {

        data = data.filter(
          (item) =>

            item.title
              .toLowerCase()
              .includes(
                search.toLowerCase()
              ) ||

            item.sender
              .toLowerCase()
              .includes(
                search.toLowerCase()
              ) ||

            item.receiver
              .toLowerCase()
              .includes(
                search.toLowerCase()
              )
        );
      }

      if (filter === "done") {

        data = data.filter(
          (item) =>
            item.status === "done"
        );
      }

      if (filter === "pending") {

        data = data.filter(
          (item) =>
            item.status ===
            "pending"
        );
      }

      return data;

    }, [
      reminders,
      search,
      filter,
    ]);

  return (

    <SafeAreaView className="flex-1 bg-[#020617]">

      {/* BG */}

      <View className="absolute -top-24 -left-20 h-72 w-72 rounded-full bg-blue-500/20" />

      <View className="absolute top-[40%] -right-20 h-72 w-72 rounded-full bg-cyan-400/10" />

      {/* HEADER */}

      <View className="px-6 pt-5">

        <BlurView
          intensity={45}
          tint="dark"
          className="overflow-hidden rounded-[35px] border border-white/10 bg-white/10 px-5 py-5"
        >

          {/* TOP */}

          <View className="flex-row items-center justify-between">

            <View>

              <Text className="text-4xl font-bold text-white">

                Reminder

              </Text>

              <Text className="mt-1 text-sm text-slate-400">

                Never miss important reminders

              </Text>

            </View>

            <Ionicons
              name="notifications-outline"
              size={30}
              color="white"
            />

          </View>

          {/* SEARCH */}

          <View className="mt-6 flex-row items-center overflow-hidden rounded-[25px] border border-cyan-400/20 bg-white/5 px-5 py-4">

            <Ionicons
              name="search-outline"
              size={22}
              color="#94A3B8"
            />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search reminder..."
              placeholderTextColor="#94A3B8"
              className="ml-3 flex-1 text-base text-white"
            />

          </View>

          {/* FILTER */}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: 20,
            }}
          >

            {[
              "latest",
              "done",
              "pending",
            ].map((item) => (

              <TouchableOpacity
                key={item}
                onPress={() =>
                  setFilter(item)
                }
                className="mr-3"
              >

                <BlurView
                  intensity={40}
                  tint="dark"
                  className={`overflow-hidden rounded-2xl px-5 py-3 ${
                    filter === item
                      ? "border border-cyan-400/30 bg-cyan-400/10"
                      : "border border-white/10 bg-white/10"
                  }`}
                >

                  <Text
                    className={`font-semibold capitalize ${
                      filter === item
                        ? "text-cyan-300"
                        : "text-slate-300"
                    }`}
                  >

                    {item}

                  </Text>

                </BlurView>

              </TouchableOpacity>
            ))}

          </ScrollView>

        </BlurView>

      </View>

      {/* REMINDERS */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 25,
          paddingBottom: 180,
        }}
      >

        <View className="flex-row flex-wrap justify-between">

          {filteredData.map(
            (item) => (

              <TouchableOpacity
                key={item.id}
                activeOpacity={0.8}

                onPress={() =>
                  router.push({
                    pathname:
                      "/reminder-details",

                    params: {
                      id: item.id,
                    },
                  })
                }

                onLongPress={() =>

                  Alert.alert(
                    "Delete Reminder",
                    "Are you sure?",

                    [
                      {
                        text: "Cancel",
                        style:
                          "cancel",
                      },

                      {
                        text:
                          "Delete",

                        style:
                          "destructive",

                        onPress:
                          () =>
                            deleteReminder(
                              item.id
                            ),
                      },
                    ]
                  )
                }

                className="mb-5 w-[48%]"
              >

                <BlurView
                  intensity={55}
                  tint="dark"
                  className={`overflow-hidden rounded-[32px] border ${item.color} bg-white/10 p-5`}
                >

                  {/* TOP */}

                  <View className="flex-row items-center justify-between">

                    <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white/10">

                      <Ionicons
                        name={
                          item.status ===
                          "done"

                            ? "checkmark-done"

                            : "alarm-outline"
                        }

                        size={24}
                        color="white"
                      />

                    </View>

                    <View
                      className={`rounded-full px-3 py-1 ${
                        item.status ===
                        "done"

                          ? "bg-emerald-400/10"

                          : "bg-red-400/10"
                      }`}
                    >

                      <Text
                        className={`text-xs font-semibold ${
                          item.status ===
                          "done"

                            ? "text-emerald-300"

                            : "text-red-300"
                        }`}
                      >

                        {item.status}

                      </Text>

                    </View>

                  </View>

                  {/* TITLE */}

                  <Text
                    numberOfLines={2}
                    className="mt-5 text-lg font-bold text-white"
                  >

                    {item.title}

                  </Text>

                  {/* INFO */}

                  <Text className="mt-2 text-sm text-slate-300">

                    From: {item.sender}

                  </Text>

                  <Text className="mt-1 text-sm text-slate-400">

                    To: {item.receiver}

                  </Text>

                  {/* TYPE */}

                  <View className="mt-4 self-start rounded-full bg-cyan-400/10 px-3 py-1">

                    <Text className="text-xs font-semibold text-cyan-300">

                      {item.type ===
                      "self"

                        ? "Self Reminder"

                        : "Tagged Reminder"}

                    </Text>

                  </View>

                  {/* STATUS BUTTON */}

                  <TouchableOpacity
                    activeOpacity={0.7}

                    onPress={(e) => {

                      e.stopPropagation();

                      toggleReminderStatus(
                        item.id
                      );
                    }}

                    className="mt-4 self-start rounded-full bg-white/10 px-3 py-2"
                  >

                    <Text className="text-xs font-semibold text-white">

                      Mark as{" "}

                      {item.status ===
                      "done"

                        ? "Pending"

                        : "Done"}

                    </Text>

                  </TouchableOpacity>

                  {/* TIME */}

                  <View className="mt-5 flex-row items-center">

                    <Ionicons
                      name="time-outline"
                      size={14}
                      color="#94A3B8"
                    />

                    <Text className="ml-1 text-xs text-slate-400">

                      {item.time}

                    </Text>

                  </View>

                </BlurView>

              </TouchableOpacity>
            )
          )}

        </View>

        {/* EMPTY */}

        {filteredData.length ===
          0 && (

          <View className="mt-20 items-center">

            <Ionicons
              name="file-tray-outline"
              size={60}
              color="#475569"
            />

            <Text className="mt-4 text-lg font-semibold text-slate-400">

              No reminders found

            </Text>

          </View>
        )}

      </ScrollView>

      {/* ADD BUTTON */}

      <TouchableOpacity
        activeOpacity={0.8}

        onPress={() =>
          router.push(
            "/(tabs)/add"
          )
        }

        className="absolute bottom-28 right-6"
      >

        <BlurView
          intensity={80}
          tint="dark"
          className="h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-green-400/30 bg-green-500/20"
        >

          <Ionicons
            name="add"
            size={42}
            color="#4ADE80"
          />

        </BlurView>

      </TouchableOpacity>

    </SafeAreaView>
  );
}
