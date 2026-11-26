// app/(tabs)/add.tsx
// Full add-reminder screen: category, repeat, date/time, location, period tracking
import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, Alert, Platform, Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import { useReminderStore } from "../../hooks/useReminderStore";
import { CATEGORIES, ReminderCategory } from "../../types/reminder";

const REPEAT_OPTIONS = [
  { id: "none",    label: "No Repeat" },
  { id: "daily",   label: "Daily"     },
  { id: "weekly",  label: "Weekly"    },
  { id: "monthly", label: "Monthly"   },
] as const;

export default function AddReminderScreen() {
  const { addReminder } = useReminderStore();

  const [title,       setTitle]       = useState("");
  const [note,        setNote]        = useState("");
  const [isSelf,      setIsSelf]      = useState(true);
  const [receiver,    setReceiver]    = useState("");
  const [priority,    setPriority]    = useState("normal");
  const [category,    setCategory]    = useState<ReminderCategory>("general");
  const [repeatType,  setRepeatType]  = useState<"none"|"daily"|"weekly"|"monthly">("none");
  const [selectedDate,setSelectedDate]= useState(new Date(Date.now() + 60 * 60 * 1000));
  const [showPicker,  setShowPicker]  = useState(false);
  const [pickerMode,  setPickerMode]  = useState<"date"|"time">("date");
  const [showDateModal, setShowDateModal] = useState(false);

  // Location fields
  const [locationBased, setLocationBased] = useState(false);
  const [locationName,  setLocationName]  = useState("");

  const catMeta = CATEGORIES.find((c) => c.id === category)!;

  const getPriorityBorder = () =>
    priority === "important" ? "border-yellow-400/30"
    : priority === "emergency" ? "border-red-500/40"
    : "border-cyan-400/30";

  // ── date picker helpers ───────────────────────────────────────────────────
  const openDatePicker = () => {
    if (Platform.OS === "ios") { setShowDateModal(true); return; }
    setPickerMode("date");
    setShowPicker(true);
  };

  const handleAndroidPick = (_: any, date?: Date) => {
    if (!date) { setShowPicker(false); return; }
    if (pickerMode === "date") {
      const merged = new Date(selectedDate);
      merged.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      setSelectedDate(merged);
      setShowPicker(false);
      setTimeout(() => { setPickerMode("time"); setShowPicker(true); }, 200);
    } else {
      const merged = new Date(selectedDate);
      merged.setHours(date.getHours(), date.getMinutes(), 0, 0);
      setSelectedDate(merged);
      setShowPicker(false);
    }
  };

  // ── submit ────────────────────────────────────────────────────────────────
  const handleCreate = async () => {
    if (!title.trim()) { Alert.alert("Error", "Please enter reminder text"); return; }
    if (!isSelf && !receiver.trim()) { Alert.alert("Error", "Enter receiver name"); return; }
    if (locationBased && !locationName.trim()) { Alert.alert("Error", "Enter location name"); return; }

    await addReminder({
      userId:     "",
      title:      title.trim(),
      note:       note.trim(),
      sender:     "You",
      receiver:   isSelf ? "You" : receiver.trim(),
      contactId:  isSelf ? "self" : receiver.trim(),
      type:       "text",
      status:     "pending",
      time:       selectedDate.toLocaleString("en-IN", { day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit", hour12:true }),
      color:      getPriorityBorder(),
      priority,
      category,
      repeatType,
      scheduledAt: selectedDate.getTime(),
      locationBased,
      locationName: locationName.trim(),
      createdAt:  Date.now(),
      isGroup:    false,
    });

    Alert.alert("✅ Reminder Created", "You'll be notified at the scheduled time.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
      <View className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-blue-500/20" />
      <View className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-cyan-400/10" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        {/* HEADER */}
        <View className="flex-row items-center px-6 pt-5">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/reminder")}
          >
            <BlurView intensity={40} tint="dark" className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-white/10">
              <Ionicons name="arrow-back" size={24} color="white" />
            </BlurView>
          </TouchableOpacity>
          <Text className="ml-5 text-3xl font-bold text-white">New Reminder</Text>
        </View>

        <View className="px-5 pt-6">
          <BlurView intensity={50} tint="dark" className="overflow-hidden rounded-[32px] border border-white/10 p-5">

            {/* ── CATEGORY ───────────────────────────────────── */}
            <Text className="mb-3 text-xs font-bold uppercase text-slate-400">Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  activeOpacity={0.8}
                  onPress={() => setCategory(cat.id)}
                  className="mr-3 items-center"
                >
                  <View className={`h-14 w-14 items-center justify-center rounded-2xl border ${
                    category === cat.id ? cat.border + " " + cat.bg : "border-white/10 bg-white/5"
                  }`}>
                    <Ionicons name={cat.icon as any} size={24} color={category === cat.id ? cat.color : "#64748B"} />
                  </View>
                  <Text className={`mt-1 text-[10px] font-semibold ${category === cat.id ? "text-white" : "text-slate-500"}`}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* ── PERIOD TRACKER extra info ───────────────────── */}
            {category === "period" && (
              <View className="mt-4 rounded-2xl border border-pink-400/20 bg-pink-400/10 p-4">
                <View className="flex-row items-center">
                  <Ionicons name="heart" size={18} color="#F472B6" />
                  <Text className="ml-2 text-sm font-semibold text-pink-300">Period Reminder</Text>
                </View>
                <Text className="mt-2 text-xs text-slate-400">
                  Set this reminder for your expected period date. Enable Monthly repeat so it auto-repeats every month.
                </Text>
              </View>
            )}

            {/* ── TITLE ──────────────────────────────────────── */}
            <Text className="mb-2 mt-5 text-xs font-bold uppercase text-slate-400">Reminder</Text>
            <View className="rounded-2xl border border-white/10 bg-white/5 px-4">
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Take medicine after lunch"
                placeholderTextColor="#475569"
                multiline
                textAlignVertical="top"
                className="py-4 text-base text-white"
                style={{ minHeight: 70 }}
              />
            </View>

            {/* ── NOTE ───────────────────────────────────────── */}
            <Text className="mb-2 mt-4 text-xs font-bold uppercase text-slate-400">Note (optional)</Text>
            <View className="rounded-2xl border border-white/10 bg-white/5 px-4">
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Additional details..."
                placeholderTextColor="#475569"
                className="py-3 text-base text-white"
              />
            </View>

            {/* ── SELF / FRIEND ───────────────────────────────── */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsSelf(!isSelf)}
              className="mt-5 flex-row items-center"
            >
              <View className={`h-7 w-7 items-center justify-center rounded-full border ${
                isSelf ? "border-cyan-400 bg-cyan-400" : "border-slate-600"
              }`}>
                {isSelf && <Ionicons name="checkmark" size={16} color="white" />}
              </View>
              <Text className="ml-3 text-base font-semibold text-white">Self Reminder</Text>
            </TouchableOpacity>

            {!isSelf && (
              <View className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4">
                <TextInput
                  value={receiver}
                  onChangeText={setReceiver}
                  placeholder="Receiver's name"
                  placeholderTextColor="#475569"
                  className="py-4 text-base text-white"
                />
              </View>
            )}

            {/* ── PRIORITY ────────────────────────────────────── */}
            <Text className="mb-3 mt-5 text-xs font-bold uppercase text-slate-400">Priority</Text>
            <View className="flex-row justify-between">
              {["normal","important","emergency"].map((p) => (
                <TouchableOpacity
                  key={p}
                  activeOpacity={0.8}
                  onPress={() => setPriority(p)}
                  className="w-[31%]"
                >
                  <View className={`items-center rounded-2xl border py-3 ${
                    priority === p
                      ? p === "emergency" ? "border-red-500/40 bg-red-500/10"
                        : p === "important" ? "border-yellow-400/30 bg-yellow-400/10"
                        : "border-cyan-400/30 bg-cyan-400/10"
                      : "border-white/10 bg-white/5"
                  }`}>
                    <Text className={`text-xs font-bold uppercase ${
                      priority === p
                        ? p === "emergency" ? "text-red-400"
                          : p === "important" ? "text-yellow-300"
                          : "text-cyan-300"
                        : "text-slate-500"
                    }`}>{p}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* ── DATE / TIME ─────────────────────────────────── */}
            <Text className="mb-2 mt-5 text-xs font-bold uppercase text-slate-400">Schedule Time</Text>
            <TouchableOpacity activeOpacity={0.8} onPress={openDatePicker}>
              <View className="flex-row items-center justify-between rounded-2xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-4">
                <View className="flex-row items-center">
                  <Ionicons name="calendar-outline" size={20} color="#67E8F9" />
                  <Text className="ml-3 text-base text-cyan-300">
                    {selectedDate.toLocaleString("en-IN", {
                      day:"2-digit", month:"short", year:"numeric",
                      hour:"2-digit", minute:"2-digit", hour12:true,
                    })}
                  </Text>
                </View>
                <Ionicons name="chevron-down" size={18} color="#67E8F9" />
              </View>
            </TouchableOpacity>

            {/* ── REPEAT ──────────────────────────────────────── */}
            <Text className="mb-3 mt-5 text-xs font-bold uppercase text-slate-400">Repeat</Text>
            <View className="flex-row flex-wrap gap-2">
              {REPEAT_OPTIONS.map((r) => (
                <TouchableOpacity
                  key={r.id}
                  activeOpacity={0.8}
                  onPress={() => setRepeatType(r.id)}
                >
                  <View className={`rounded-full border px-4 py-2 ${
                    repeatType === r.id
                      ? "border-cyan-400/30 bg-cyan-400/10"
                      : "border-white/10 bg-white/5"
                  }`}>
                    <Text className={`text-xs font-bold ${
                      repeatType === r.id ? "text-cyan-300" : "text-slate-400"
                    }`}>{r.label}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* ── LOCATION BASED ──────────────────────────────── */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setLocationBased(!locationBased)}
              className="mt-5 flex-row items-center"
            >
              <View className={`h-7 w-7 items-center justify-center rounded-full border ${
                locationBased ? "border-green-400 bg-green-400" : "border-slate-600"
              }`}>
                {locationBased && <Ionicons name="checkmark" size={16} color="white" />}
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-base font-semibold text-white">Location Reminder</Text>
                <Text className="text-xs text-slate-500">Remind me when I reach a place</Text>
              </View>
              <Ionicons name="location" size={18} color={locationBased ? "#4ADE80" : "#475569"} />
            </TouchableOpacity>

            {locationBased && (
              <View className="mt-3">
                <View className="rounded-2xl border border-green-400/20 bg-green-400/5 px-4">
                  <TextInput
                    value={locationName}
                    onChangeText={setLocationName}
                    placeholder="e.g. My College, Office, Gym"
                    placeholderTextColor="#475569"
                    className="py-4 text-base text-white"
                  />
                </View>
                <Text className="mt-2 text-xs text-slate-500">
                  💡 Tip: Enter the place name. App will remind you when you arrive there.
                </Text>
              </View>
            )}

            {/* ── CREATE BUTTON ────────────────────────────────── */}
            <TouchableOpacity activeOpacity={0.85} onPress={handleCreate} className="mt-8">
              <View className={`items-center rounded-[24px] border ${catMeta.border} ${catMeta.bg} py-5`}>
                <View className="flex-row items-center">
                  <Ionicons name={catMeta.icon as any} size={22} color={catMeta.color} />
                  <Text className="ml-2 text-lg font-bold text-white">Create Reminder</Text>
                </View>
              </View>
            </TouchableOpacity>

          </BlurView>
        </View>
      </ScrollView>

      {/* Android date/time pickers */}
      {showPicker && Platform.OS === "android" && (
        <DateTimePicker
          value={selectedDate}
          mode={pickerMode}
          display="default"
          minimumDate={new Date()}
          onChange={handleAndroidPick}
        />
      )}

      {/* iOS modal picker */}
      {Platform.OS === "ios" && (
        <Modal visible={showDateModal} transparent animationType="slide" onRequestClose={() => setShowDateModal(false)}>
          <View className="flex-1 justify-end">
            <BlurView intensity={90} tint="dark" className="overflow-hidden rounded-t-[28px] border-t border-white/10 px-6 pb-10 pt-4">
              <View className="mb-4 flex-row items-center justify-between">
                <Text className="text-lg font-bold text-white">Pick Date & Time</Text>
                <TouchableOpacity onPress={() => setShowDateModal(false)}>
                  <Text className="font-bold text-cyan-400">Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={selectedDate}
                mode="datetime"
                display="spinner"
                minimumDate={new Date()}
                onChange={(_, d) => { if (d) setSelectedDate(d); }}
                textColor="white"
                style={{ height: 180 }}
              />
            </BlurView>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}
