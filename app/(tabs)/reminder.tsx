// app/(tabs)/reminder.tsx
// Home screen: category tabs + reminder cards with edit/delete/repeat info
import React, { useMemo, useState, useEffect, useRef } from "react";
import {
  View, Text, TouchableOpacity, TextInput,
  ScrollView, Alert, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useReminderStore } from "../../hooks/useReminderStore";
import { CATEGORIES } from "../../types/reminder";

export default function ReminderScreen() {
  const { reminders, isLoading, toggleReminderStatus, deleteReminder, subscribeReminders } =
    useReminderStore();

  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState<"all"|"done"|"pending">("all");
  const [selCat,   setSelCat]   = useState<string>("all");
  const unsubRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let alive = true;
    subscribeReminders().then((u) => { if (alive && u) unsubRef.current = u; });
    return () => { alive = false; unsubRef.current?.(); };
  }, []);

  const allCats = [{ id: "all", label: "All", icon: "apps", color: "#67E8F9", bg: "bg-cyan-400/10", border: "border-cyan-400/20" }, ...CATEGORIES];

  const filtered = useMemo(() => {
    let data = [...reminders];
    if (selCat !== "all")       data = data.filter((r) => r.category === selCat);
    if (filter === "done")      data = data.filter((r) => r.status === "done");
    if (filter === "pending")   data = data.filter((r) => r.status === "pending");
    if (search.trim())          data = data.filter((r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.receiver.toLowerCase().includes(search.toLowerCase())
    );
    return data;
  }, [reminders, selCat, filter, search]);

  const getCatMeta = (id: string) =>
    CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];

  const getPriorityStyle = (p: string) =>
    p === "emergency" ? { bg: "bg-red-500/10",    text: "text-red-400",    icon: "warning"       }
    : p === "important"  ? { bg: "bg-yellow-400/10", text: "text-yellow-300", icon: "star"          }
    :                      { bg: "bg-cyan-400/10",   text: "text-cyan-300",   icon: "notifications" };

  const getRepeatLabel = (r: string) =>
    r === "daily" ? "🔁 Daily" : r === "weekly" ? "🔁 Weekly" : r === "monthly" ? "🔁 Monthly" : "";

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
      <View className="absolute -top-24 -left-20 h-72 w-72 rounded-full bg-blue-500/20" />
      <View className="absolute top-[40%] -right-20 h-72 w-72 rounded-full bg-cyan-400/10" />

      {/* ── HEADER ── */}
      <View className="px-5 pt-4">
        <BlurView intensity={45} tint="dark" className="overflow-hidden rounded-[32px] border border-white/10 px-5 py-4">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-4xl font-bold text-white">Reminders</Text>
              <Text className="mt-1 text-sm text-slate-400">{filtered.length} reminder{filtered.length !== 1 ? "s" : ""}</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push("/contacts")}
              className="h-14 w-14 items-center justify-center rounded-full bg-cyan-400/10"
            >
              <Ionicons name="people" size={26} color="#67E8F9" />
            </TouchableOpacity>
          </View>

          {/* Search */}
          <View className="mt-4 flex-row items-center overflow-hidden rounded-[22px] border border-white/10 bg-white/5 px-4 py-3">
            <Ionicons name="search-outline" size={20} color="#94A3B8" />
            <TextInput
              value={search} onChangeText={setSearch}
              placeholder="Search reminders..."
              placeholderTextColor="#475569"
              className="ml-3 flex-1 text-base text-white"
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={20} color="#64748B" />
              </TouchableOpacity>
            )}
          </View>

          {/* Status filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingTop: 14 }}>
            {(["all","pending","done"] as const).map((f) => (
              <TouchableOpacity key={f} activeOpacity={0.8} onPress={() => setFilter(f)} className="mr-3">
                <View className={`rounded-2xl border px-5 py-2 ${filter === f ? "border-cyan-400/30 bg-cyan-400/10" : "border-white/10 bg-white/5"}`}>
                  <Text className={`text-xs font-bold capitalize ${filter === f ? "text-cyan-300" : "text-slate-400"}`}>{f}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </BlurView>
      </View>

      {/* ── CATEGORY TABS ── */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 14 }}>
        {allCats.map((cat) => (
          <TouchableOpacity key={cat.id} activeOpacity={0.8} onPress={() => setSelCat(cat.id)} className="mr-3 items-center">
            <View className={`h-12 w-12 items-center justify-center rounded-2xl border ${selCat === cat.id ? cat.border + " " + cat.bg : "border-white/10 bg-white/5"}`}>
              <Ionicons name={cat.icon as any} size={20} color={selCat === cat.id ? cat.color : "#475569"} />
            </View>
            <Text className={`mt-1 text-[9px] font-semibold ${selCat === cat.id ? "text-white" : "text-slate-600"}`}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── LOADING ── */}
      {isLoading && reminders.length === 0 && (
        <View className="mt-8 items-center"><ActivityIndicator size="large" color="#67E8F9" /></View>
      )}

      {/* ── LIST ── */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 160 }}>
        <View className="flex-row flex-wrap justify-between">
          {filtered.map((item) => {
            const catM = getCatMeta(item.category);
            const priS = getPriorityStyle(item.priority);
            const repL = getRepeatLabel(item.repeatType);

            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                className="mb-4 w-[48%]"
                onPress={() => router.push({ pathname: "/reminder-details", params: { id: item.id } })}
                onLongPress={() =>
                  Alert.alert("Delete?", `"${item.title}"`, [
                    { text: "Cancel", style: "cancel" },
                    { text: "Delete", style: "destructive", onPress: () => deleteReminder(item.id) },
                  ])
                }
              >
                <BlurView
                  intensity={55} tint="dark"
                  className={`overflow-hidden rounded-[28px] border ${item.color || catM.border} bg-white/10 p-4`}
                >
                  {/* Top row */}
                  <View className="flex-row items-center justify-between">
                    <View className={`h-11 w-11 items-center justify-center rounded-2xl ${catM.bg}`}>
                      <Ionicons name={catM.icon as any} size={20} color={catM.color} />
                    </View>
                    <View className={`rounded-full px-2 py-1 ${priS.bg}`}>
                      <Ionicons name={priS.icon as any} size={11} color="white" />
                    </View>
                  </View>

                  {/* Title */}
                  <Text numberOfLines={2} className="mt-3 text-base font-bold leading-5 text-white">{item.title}</Text>

                  {/* Category label */}
                  <View className={`mt-2 self-start rounded-full border px-2 py-0.5 ${catM.border} ${catM.bg}`}>
                    <Text className="text-[10px] font-semibold" style={{ color: catM.color }}>{catM.label}</Text>
                  </View>

                  {/* Repeat */}
                  {repL ? <Text className="mt-2 text-[10px] text-slate-400">{repL}</Text> : null}

                  {/* Location */}
                  {item.locationBased && item.locationName ? (
                    <View className="mt-1 flex-row items-center">
                      <Ionicons name="location" size={11} color="#4ADE80" />
                      <Text numberOfLines={1} className="ml-1 flex-1 text-[10px] text-green-400">{item.locationName}</Text>
                    </View>
                  ) : null}

                  {/* Status toggle */}
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={(e) => { e.stopPropagation(); toggleReminderStatus(item.id); }}
                    className={`mt-3 self-start rounded-full px-3 py-1.5 ${item.status === "done" ? "bg-emerald-400/10" : "bg-red-400/10"}`}
                  >
                    <Text className={`text-[11px] font-semibold ${item.status === "done" ? "text-emerald-300" : "text-red-300"}`}>
                      {item.status === "done" ? "✓ Done" : "⏳ Pending"}
                    </Text>
                  </TouchableOpacity>

                  {/* Time */}
                  <View className="mt-3 flex-row items-center">
                    <Ionicons name="time-outline" size={12} color="#475569" />
                    <Text numberOfLines={1} className="ml-1 flex-1 text-[10px] text-slate-500">{item.time}</Text>
                  </View>
                </BlurView>
              </TouchableOpacity>
            );
          })}
        </View>

        {!isLoading && filtered.length === 0 && (
          <View className="mt-24 items-center">
            <Ionicons name="file-tray-outline" size={70} color="#1E293B" />
            <Text className="mt-4 text-lg font-semibold text-slate-600">No reminders</Text>
            <Text className="mt-1 text-sm text-slate-700">Tap + to add one</Text>
          </View>
        )}
      </ScrollView>

      {/* ── FAB ── */}
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => router.push("/(tabs)/add")}
        className="absolute bottom-28 right-5"
      >
        <BlurView intensity={80} tint="dark" className="h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-cyan-400/30 bg-cyan-500/20">
          <Ionicons name="add" size={42} color="#67E8F9" />
        </BlurView>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
