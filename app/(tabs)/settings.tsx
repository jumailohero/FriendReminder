import React, { useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
} from "firebase/firestore";

import { db } from "../../lib/firebase";
import { useAuthStore } from "../../hooks/useAuthStore";
import { useUserStore } from "../../hooks/useUserStore";

export default function SettingsScreen() {
  const { logout } = useAuthStore();
  const { user, logoutUser, setUser } = useUserStore();

  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);

  // Editable fields
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [city, setCity] = useState(user?.city || "");
  const [email, setEmail] = useState(user?.email || "");

  // =====================
  // SAVE PROFILE
  // =====================

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert("Error", "Name cannot be empty");
      return;
    }

    try {
      setSaving(true);

      const savedUser = await AsyncStorage.getItem("loggedInUser");
      if (!savedUser) return;

      const me = JSON.parse(savedUser);

      const snap = await getDocs(
        query(collection(db, "users"), where("phone", "==", me.phone))
      );

      if (!snap.empty) {
        await updateDoc(doc(db, "users", snap.docs[0].id), {
          name: name.trim(),
          bio: bio.trim(),
          city: city.trim(),
          email: email.trim(),
        });

        setUser({
          ...user!,
          name: name.trim(),
          bio: bio.trim(),
          city: city.trim(),
          email: email.trim(),
        });

        Alert.alert("Success", "Profile updated!");
        setEditMode(false);
      }
    } catch (err) {
      console.log("SAVE PROFILE ERR:", err);
      Alert.alert("Error", "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  // =====================
  // LOGOUT
  // =====================

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await AsyncStorage.removeItem("loggedInUser");
            logoutUser();
            logout();
            router.replace("/(auth)/login");
          } catch (err) {
            console.log("LOGOUT ERR:", err);
          }
        },
      },
    ]);
  };

  const menuItems = [
    {
      icon: "people-outline",
      label: "Friends",
      color: "#67E8F9",
      bg: "bg-cyan-400/10",
      border: "border-cyan-400/20",
      onPress: () => router.push("/friends"),
    },
    {
      icon: "notifications-outline",
      label: "Notifications",
      color: "#FACC15",
      bg: "bg-yellow-400/10",
      border: "border-yellow-400/20",
      onPress: () => Alert.alert("Coming Soon", "Notification settings coming soon"),
    },
    {
      icon: "shield-checkmark-outline",
      label: "Privacy",
      color: "#4ADE80",
      bg: "bg-green-400/10",
      border: "border-green-400/20",
      onPress: () => Alert.alert("Coming Soon", "Privacy settings coming soon"),
    },
    {
      icon: "help-circle-outline",
      label: "Help & Support",
      color: "#A78BFA",
      bg: "bg-purple-400/10",
      border: "border-purple-400/20",
      onPress: () => Alert.alert("Support", "Contact: support@friendlyreminder.app"),
    },
    {
      icon: "information-circle-outline",
      label: "About App",
      color: "#94A3B8",
      bg: "bg-slate-400/10",
      border: "border-slate-400/20",
      onPress: () =>
        Alert.alert(
          "Friendly Reminder",
          "Version 1.0.0\nBuilt with ❤️ using Expo + Firebase"
        ),
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">

      {/* BG */}
      <View className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-blue-500/20" />
      <View className="absolute bottom-0 -right-20 h-72 w-72 rounded-full bg-cyan-400/10" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* TITLE */}
        <View className="mb-6 flex-row items-center justify-between">
          <View>
            <Text className="text-4xl font-bold text-white">Settings</Text>
            <Text className="mt-1 text-sm text-slate-400">Manage your account</Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              if (editMode) {
                // Cancel — reset fields
                setName(user?.name || "");
                setBio(user?.bio || "");
                setCity(user?.city || "");
                setEmail(user?.email || "");
                setEditMode(false);
              } else {
                setEditMode(true);
              }
            }}
          >
            <BlurView
              intensity={50}
              tint="dark"
              className={`h-12 w-12 items-center justify-center overflow-hidden rounded-full border ${
                editMode ? "border-red-400/30 bg-red-400/10" : "border-cyan-400/20 bg-cyan-400/10"
              }`}
            >
              <Ionicons
                name={editMode ? "close" : "create-outline"}
                size={22}
                color={editMode ? "#F87171" : "#67E8F9"}
              />
            </BlurView>
          </TouchableOpacity>
        </View>

        {/* PROFILE CARD */}
        <BlurView
          intensity={60}
          tint="dark"
          className="overflow-hidden rounded-[30px] border border-white/10 bg-white/10 p-6"
        >
          {/* AVATAR */}
          <View className="mb-6 items-center">
            <View className="h-28 w-28 items-center justify-center rounded-full bg-cyan-500">
              <Ionicons name="person" size={50} color="white" />
            </View>
            <View className="mt-2 rounded-full bg-green-500/10 px-3 py-1">
              <Text className="text-xs font-bold text-green-400">● Online</Text>
            </View>
          </View>

          {editMode ? (
            // ─── EDIT MODE ───
            <View>
              <Text className="mb-2 text-xs font-bold uppercase text-slate-400">
                Full Name
              </Text>
              <View className="mb-4 rounded-2xl border border-white/10 bg-white/5 px-4">
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Your name"
                  placeholderTextColor="#475569"
                  className="py-3 text-base text-white"
                />
              </View>

              <Text className="mb-2 text-xs font-bold uppercase text-slate-400">
                Email
              </Text>
              <View className="mb-4 rounded-2xl border border-white/10 bg-white/5 px-4">
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="your@email.com"
                  placeholderTextColor="#475569"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  className="py-3 text-base text-white"
                />
              </View>

              <Text className="mb-2 text-xs font-bold uppercase text-slate-400">
                City
              </Text>
              <View className="mb-4 rounded-2xl border border-white/10 bg-white/5 px-4">
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="Your city"
                  placeholderTextColor="#475569"
                  className="py-3 text-base text-white"
                />
              </View>

              <Text className="mb-2 text-xs font-bold uppercase text-slate-400">
                Bio
              </Text>
              <View className="mb-6 rounded-2xl border border-white/10 bg-white/5 px-4">
                <TextInput
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Tell something about yourself..."
                  placeholderTextColor="#475569"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  className="py-3 text-base text-white"
                  style={{ minHeight: 70 }}
                />
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleSaveProfile}
                disabled={saving}
              >
                <BlurView
                  intensity={70}
                  tint="dark"
                  className="items-center justify-center overflow-hidden rounded-2xl border border-cyan-400/30 bg-cyan-400/10 py-4"
                >
                  {saving ? (
                    <ActivityIndicator color="#67E8F9" />
                  ) : (
                    <Text className="text-base font-bold text-cyan-300">
                      Save Changes
                    </Text>
                  )}
                </BlurView>
              </TouchableOpacity>
            </View>
          ) : (
            // ─── VIEW MODE ───
            <View className="items-center">
              <Text className="text-2xl font-bold text-white">
                {user?.name || "User"}
              </Text>

              {user?.username ? (
                <Text className="mt-1 text-sm text-cyan-300">@{user.username}</Text>
              ) : null}

              <View className="mt-3 flex-row items-center">
                <Ionicons name="call-outline" size={15} color="#94A3B8" />
                <Text className="ml-1 text-slate-400">+91 {user?.phone || "—"}</Text>
              </View>

              {user?.email ? (
                <View className="mt-2 flex-row items-center">
                  <Ionicons name="mail-outline" size={15} color="#94A3B8" />
                  <Text className="ml-1 text-slate-400">{user.email}</Text>
                </View>
              ) : null}

              {user?.city ? (
                <View className="mt-2 flex-row items-center">
                  <Ionicons name="location-outline" size={15} color="#94A3B8" />
                  <Text className="ml-1 text-slate-400">{user.city}</Text>
                </View>
              ) : null}

              {user?.bio ? (
                <Text className="mt-4 text-center text-sm text-slate-300">
                  {user.bio}
                </Text>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setEditMode(true)}
                className="mt-5"
              >
                <View className="flex-row items-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-5 py-2">
                  <Ionicons name="create-outline" size={16} color="#67E8F9" />
                  <Text className="ml-2 text-sm font-bold text-cyan-300">
                    Edit Profile
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          )}
        </BlurView>

        {/* MENU ITEMS */}
        <Text className="mb-4 mt-8 text-lg font-bold text-slate-300">General</Text>

        <View className="overflow-hidden rounded-[28px] border border-white/10">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              activeOpacity={0.8}
              onPress={item.onPress}
            >
              <BlurView
                intensity={40}
                tint="dark"
                className={`flex-row items-center border-b border-white/5 bg-white/5 px-5 py-5 ${
                  index === menuItems.length - 1 ? "border-b-0" : ""
                }`}
              >
                <View
                  className={`h-11 w-11 items-center justify-center rounded-2xl border ${item.bg} ${item.border}`}
                >
                  <Ionicons name={item.icon as any} size={22} color={item.color} />
                </View>

                <Text className="ml-4 flex-1 text-base font-semibold text-white">
                  {item.label}
                </Text>

                <Ionicons name="chevron-forward" size={18} color="#475569" />
              </BlurView>
            </TouchableOpacity>
          ))}
        </View>

        {/* LOGOUT */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleLogout}
          className="mt-6"
        >
          <BlurView
            intensity={60}
            tint="dark"
            className="flex-row items-center overflow-hidden rounded-[28px] border border-red-500/20 bg-red-500/10 px-5 py-5"
          >
            <View className="h-11 w-11 items-center justify-center rounded-2xl border border-red-400/20 bg-red-400/10">
              <Ionicons name="log-out-outline" size={22} color="#F87171" />
            </View>
            <Text className="ml-4 flex-1 text-base font-bold text-red-400">
              Logout
            </Text>
            <Ionicons name="chevron-forward" size={18} color="#F87171" />
          </BlurView>
        </TouchableOpacity>

        {/* VERSION */}
        <Text className="mt-8 text-center text-xs text-slate-600">
          Friendly Reminder v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
