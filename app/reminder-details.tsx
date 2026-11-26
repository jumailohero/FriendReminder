// app/reminder-details.tsx  — view + edit + delete + repeat info
import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, Alert,
  ScrollView, TextInput, Modal, Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useReminderStore } from "../hooks/useReminderStore";
import { CATEGORIES } from "../types/reminder";

const REPEAT_OPTIONS = [
  { id:"none",    label:"No Repeat" },
  { id:"daily",   label:"Daily"     },
  { id:"weekly",  label:"Weekly"    },
  { id:"monthly", label:"Monthly"   },
] as const;

export default function ReminderDetailsScreen() {
  const { id } = useLocalSearchParams();
  const { reminders, deleteReminder, toggleReminderStatus, updateReminder } = useReminderStore();

  const reminder = reminders.find((r) => r.id === id);

  const [editMode, setEditMode] = useState(false);
  const [title,      setTitle]      = useState(reminder?.title      ?? "");
  const [note,       setNote]       = useState(reminder?.note       ?? "");
  const [priority,   setPriority]   = useState(reminder?.priority   ?? "normal");
  const [repeatType, setRepeatType] = useState<any>(reminder?.repeatType ?? "none");
  const [selDate,    setSelDate]    = useState(new Date(reminder?.scheduledAt || Date.now()));
  const [showPicker, setShowPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<"date"|"time">("date");
  const [showModal,  setShowModal]  = useState(false);

  if (!reminder) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#020617]">
        <Text className="text-lg text-white">Reminder not found</Text>
      </SafeAreaView>
    );
  }

  const catMeta = CATEGORIES.find((c) => c.id === reminder.category) ?? CATEGORIES[0];

  const handleDelete = () =>
    Alert.alert("Delete Reminder", `"${reminder.title}"`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
          await deleteReminder(reminder.id);
          router.back();
        }},
    ]);

  const handleSave = async () => {
    if (!title.trim()) { Alert.alert("Error", "Title cannot be empty"); return; }
    await updateReminder(reminder.id, {
      title:      title.trim(),
      note:       note.trim(),
      priority,
      repeatType,
      scheduledAt: selDate.getTime(),
      time: selDate.toLocaleString("en-IN", {
        day:"2-digit", month:"short", hour:"2-digit", minute:"2-digit", hour12:true,
      }),
    });
    setEditMode(false);
    Alert.alert("✅ Saved", "Reminder updated");
  };

  const openDatePicker = () => {
    if (Platform.OS === "ios") { setShowModal(true); return; }
    setPickerMode("date"); setShowPicker(true);
  };

  const handleAndroidPick = (_: any, date?: Date) => {
    if (!date) { setShowPicker(false); return; }
    if (pickerMode === "date") {
      const m = new Date(selDate);
      m.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      setSelDate(m); setShowPicker(false);
      setTimeout(() => { setPickerMode("time"); setShowPicker(true); }, 200);
    } else {
      const m = new Date(selDate);
      m.setHours(date.getHours(), date.getMinutes(), 0, 0);
      setSelDate(m); setShowPicker(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
      <View className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-cyan-500/20" />
      <View className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-blue-500/10" />

      {/* HEADER */}
      <View className="flex-row items-center justify-between px-5 pt-5">
        <TouchableOpacity activeOpacity={0.7}
          onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/reminder")}
        >
          <BlurView intensity={40} tint="dark" className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-white/10">
            <Ionicons name="arrow-back" size={24} color="white" />
          </BlurView>
        </TouchableOpacity>

        <View className="flex-row gap-3">
          {/* Edit / Save */}
          <TouchableOpacity activeOpacity={0.8} onPress={() => editMode ? handleSave() : setEditMode(true)}>
            <BlurView intensity={40} tint="dark" className={`h-14 w-14 items-center justify-center overflow-hidden rounded-full border ${editMode ? "border-green-400/30 bg-green-400/10" : "border-cyan-400/20 bg-cyan-400/10"}`}>
              <Ionicons name={editMode ? "checkmark" : "create-outline"} size={24} color={editMode ? "#34D399" : "#22D3EE"} />
            </BlurView>
          </TouchableOpacity>

          {/* Delete */}
          <TouchableOpacity activeOpacity={0.8} onPress={handleDelete}>
            <BlurView intensity={40} tint="dark" className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-red-400/20 bg-red-400/10">
              <Ionicons name="trash-outline" size={22} color="#F87171" />
            </BlurView>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 80 }}
      >
        <BlurView intensity={60} tint="dark" className={`overflow-hidden rounded-[32px] border ${reminder.color || catMeta.border} p-6`}>

          {/* Icon + category */}
          <View className="flex-row items-center">
            <View className={`h-16 w-16 items-center justify-center rounded-2xl ${catMeta.bg}`}>
              <Ionicons name={catMeta.icon as any} size={30} color={catMeta.color} />
            </View>
            <View className="ml-4">
              <Text className="text-sm font-bold" style={{ color: catMeta.color }}>{catMeta.label}</Text>
              {reminder.repeatType !== "none" && (
                <Text className="mt-1 text-xs text-slate-400">
                  🔁 Repeats {reminder.repeatType}
                </Text>
              )}
            </View>
          </View>

          {editMode ? (
            // ── EDIT MODE ──────────────────────────────────────────────────
            <View className="mt-5">
              <Text className="mb-2 text-xs font-bold uppercase text-slate-400">Title</Text>
              <View className="rounded-2xl border border-white/10 bg-white/5 px-4">
                <TextInput value={title} onChangeText={setTitle} multiline textAlignVertical="top"
                  placeholderTextColor="#475569" className="py-3 text-base text-white" style={{ minHeight:70 }} />
              </View>

              <Text className="mb-2 mt-4 text-xs font-bold uppercase text-slate-400">Note</Text>
              <View className="rounded-2xl border border-white/10 bg-white/5 px-4">
                <TextInput value={note} onChangeText={setNote} placeholderTextColor="#475569"
                  placeholder="Add note..." className="py-3 text-base text-white" />
              </View>

              <Text className="mb-3 mt-4 text-xs font-bold uppercase text-slate-400">Priority</Text>
              <View className="flex-row gap-3">
                {["normal","important","emergency"].map((p) => (
                  <TouchableOpacity key={p} activeOpacity={0.8} onPress={() => setPriority(p)} className="flex-1">
                    <View className={`items-center rounded-2xl border py-3 ${
                      priority===p
                        ? p==="emergency" ? "border-red-500/40 bg-red-500/10"
                          : p==="important" ? "border-yellow-400/30 bg-yellow-400/10"
                          : "border-cyan-400/30 bg-cyan-400/10"
                        : "border-white/10 bg-white/5"
                    }`}>
                      <Text className={`text-xs font-bold uppercase ${
                        priority===p
                          ? p==="emergency" ? "text-red-400"
                            : p==="important" ? "text-yellow-300"
                            : "text-cyan-300"
                          : "text-slate-500"
                      }`}>{p}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="mb-2 mt-4 text-xs font-bold uppercase text-slate-400">Schedule</Text>
              <TouchableOpacity activeOpacity={0.8} onPress={openDatePicker}>
                <View className="flex-row items-center justify-between rounded-2xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-4">
                  <Text className="text-base text-cyan-300">
                    {selDate.toLocaleString("en-IN",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:true})}
                  </Text>
                  <Ionicons name="calendar-outline" size={18} color="#67E8F9" />
                </View>
              </TouchableOpacity>

              <Text className="mb-3 mt-4 text-xs font-bold uppercase text-slate-400">Repeat</Text>
              <View className="flex-row flex-wrap gap-2">
                {REPEAT_OPTIONS.map((r) => (
                  <TouchableOpacity key={r.id} activeOpacity={0.8} onPress={() => setRepeatType(r.id)}>
                    <View className={`rounded-full border px-4 py-2 ${repeatType===r.id ? "border-cyan-400/30 bg-cyan-400/10" : "border-white/10 bg-white/5"}`}>
                      <Text className={`text-xs font-bold ${repeatType===r.id ? "text-cyan-300" : "text-slate-400"}`}>{r.label}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            // ── VIEW MODE ──────────────────────────────────────────────────
            <View className="mt-5">
              <Text className="text-2xl font-bold text-white">{reminder.title}</Text>

              {reminder.note ? (
                <Text className="mt-3 text-sm text-slate-400">{reminder.note}</Text>
              ) : null}

              {/* Status */}
              <View className={`mt-4 self-start rounded-full px-4 py-2 ${reminder.status==="done" ? "bg-emerald-400/10" : "bg-red-400/10"}`}>
                <Text className={`font-semibold ${reminder.status==="done" ? "text-emerald-300" : "text-red-300"}`}>
                  {reminder.status==="done" ? "✓ Completed" : "⏳ Pending"}
                </Text>
              </View>

              <View className="mt-6 space-y-3">
                <Row icon="time-outline"  color="#67E8F9" label="Time"     value={reminder.time} />
                <Row icon="person-outline" color="#94A3B8" label="Receiver" value={reminder.receiver} />
                {reminder.locationBased && reminder.locationName
                  ? <Row icon="location-outline" color="#4ADE80" label="Location" value={reminder.locationName} />
                  : null}
                {reminder.repeatType !== "none"
                  ? <Row icon="refresh-outline" color="#A78BFA" label="Repeat" value={reminder.repeatType} />
                  : null}
              </View>
            </View>
          )}

          {/* Action buttons */}
          {!editMode && (
            <View className="mt-8 flex-row gap-4">
              <TouchableOpacity activeOpacity={0.8} onPress={() => toggleReminderStatus(reminder.id)} className="flex-1">
                <BlurView intensity={70} tint="dark" className="items-center justify-center overflow-hidden rounded-[22px] border border-cyan-400/20 bg-cyan-400/10 py-4">
                  <Text className="font-bold text-cyan-300">
                    Mark {reminder.status==="done" ? "Pending" : "Done"}
                  </Text>
                </BlurView>
              </TouchableOpacity>

              <TouchableOpacity activeOpacity={0.8} onPress={handleDelete} className="flex-1">
                <BlurView intensity={70} tint="dark" className="items-center justify-center overflow-hidden rounded-[22px] border border-red-400/20 bg-red-400/10 py-4">
                  <Text className="font-bold text-red-400">Delete</Text>
                </BlurView>
              </TouchableOpacity>
            </View>
          )}
        </BlurView>
      </ScrollView>

      {/* Android pickers */}
      {showPicker && Platform.OS==="android" && (
        <DateTimePicker value={selDate} mode={pickerMode} display="default" minimumDate={new Date()} onChange={handleAndroidPick} />
      )}

      {/* iOS modal */}
      {Platform.OS==="ios" && (
        <Modal visible={showModal} transparent animationType="slide" onRequestClose={()=>setShowModal(false)}>
          <View className="flex-1 justify-end">
            <BlurView intensity={90} tint="dark" className="overflow-hidden rounded-t-[28px] border-t border-white/10 px-6 pb-10 pt-4">
              <View className="mb-4 flex-row justify-between">
                <Text className="text-lg font-bold text-white">Pick Date & Time</Text>
                <TouchableOpacity onPress={()=>setShowModal(false)}><Text className="font-bold text-cyan-400">Done</Text></TouchableOpacity>
              </View>
              <DateTimePicker value={selDate} mode="datetime" display="spinner" minimumDate={new Date()}
                onChange={(_,d)=>{if(d)setSelDate(d);}} textColor="white" style={{height:180}} />
            </BlurView>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

function Row({ icon, color, label, value }: { icon: string; color: string; label: string; value: string }) {
  return (
    <View className="flex-row items-start mt-3">
      <Ionicons name={icon as any} size={16} color={color} style={{ marginTop: 2 }} />
      <View className="ml-3">
        <Text className="text-xs text-slate-500">{label}</Text>
        <Text className="text-sm font-semibold text-white capitalize">{value}</Text>
      </View>
    </View>
  );
}
