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

import DateTimePicker
from "@react-native-community/datetimepicker";

import { SafeAreaView }
from "react-native-safe-area-context";

import { BlurView }
from "expo-blur";

import { Ionicons }
from "@expo/vector-icons";

import { router }
from "expo-router";

import {
  useReminderStore,
} from "../../hooks/useReminderStore";

import {
  requestNotificationPermission,
  scheduleReminderNotification,
} from "../../lib/notifications";

export default function AddReminderScreen() {

  const {
    addReminder,
  } = useReminderStore();

  const [
    reminderText,
    setReminderText,
  ] = useState("");

  const [
    receiver,
    setReceiver,
  ] = useState("");

  const [phone, setPhone] =
    useState("");

  const [isSelf, setIsSelf] =
    useState(false);

  const [showPicker, setShowPicker] =
    useState(false);

  const [selectedDate, setSelectedDate] =
    useState(new Date());

  const handleCreateReminder =
    async () => {

      if (!reminderText.trim()) {

        alert("Enter reminder");

        return;
      }

      const permission =
        await requestNotificationPermission();

      if (!permission)
        return;

      await addReminder({

        title: reminderText,

        sender: "You",

        receiver:
          isSelf
            ? "You"
            : receiver,

        type:
          isSelf
            ? "self"
            : "receiver",

        status: "pending",

        time:
          selectedDate.toLocaleString(),

        color:
          "border-cyan-400/30",
      });

      await scheduleReminderNotification(

        "Reminder 🔔",

        reminderText,

        selectedDate
      );

      alert(
        "Reminder Created Successfully"
      );

      router.back();
    };

  return (

    <SafeAreaView
      className="flex-1 bg-[#020617]"
    >

      <ScrollView>

        <View className="px-6 pt-10">

          <BlurView
            intensity={50}
            tint="dark"
            className="rounded-[35px] border border-white/10 bg-white/10 p-6"
          >

            <Text className="mb-3 text-white">

              Reminder Text

            </Text>

            <TextInput
              value={reminderText}
              onChangeText={
                setReminderText
              }
              placeholder="Write reminder..."
              placeholderTextColor="#94A3B8"
              className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white"
            />

            <TouchableOpacity
              onPress={() =>
                setIsSelf(!isSelf)
              }
              className="mt-5 flex-row items-center"
            >

              <View
                className={`h-7 w-7 rounded-full border items-center justify-center ${
                  isSelf
                    ? "bg-cyan-400 border-cyan-400"
                    : "border-slate-500"
                }`}
              >

                {isSelf && (

                  <Ionicons
                    name="checkmark"
                    size={16}
                    color="white"
                  />
                )}

              </View>

              <Text className="ml-3 text-white">

                Self Reminder

              </Text>

            </TouchableOpacity>

            {!isSelf && (

              <>
                <TextInput
                  value={receiver}
                  onChangeText={
                    setReceiver
                  }
                  placeholder="Receiver"
                  placeholderTextColor="#94A3B8"
                  className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white"
                />

                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Phone"
                  placeholderTextColor="#94A3B8"
                  className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-white"
                />
              </>
            )}

            {/* DATE */}

            <TouchableOpacity
              onPress={() =>
                setShowPicker(true)
              }
              className="mt-6 rounded-2xl border border-cyan-400/30 bg-cyan-400/10 p-4"
            >

              <Text className="text-cyan-300">

                {selectedDate.toLocaleString()}

              </Text>

            </TouchableOpacity>

            {showPicker && (

              <DateTimePicker
                value={selectedDate}
                mode="datetime"
                is24Hour={false}
                onChange={(
                  event,
                  date
                ) => {

                  setShowPicker(false);

                  if (date) {

                    setSelectedDate(
                      date
                    );
                  }
                }}
              />
            )}

            <TouchableOpacity
              onPress={
                handleCreateReminder
              }
              className="mt-8 rounded-2xl bg-cyan-500 py-4 items-center"
            >

              <Text className="font-bold text-white">

                Create Reminder

              </Text>

            </TouchableOpacity>

          </BlurView>

        </View>

      </ScrollView>

    </SafeAreaView>
  );
}