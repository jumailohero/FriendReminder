import React, { useState, useEffect } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "../lib/firebase";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Friend {
  id: string;
  name: string;
  phone: string;
  city?: string;
}

export default function CreateGroupScreen() {
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // =====================
  // LOAD FRIENDS
  // =====================

  useEffect(() => {
    loadFriends();
  }, []);

  const loadFriends = async () => {
    try {
      setLoading(true);

      const savedUser = await AsyncStorage.getItem("loggedInUser");
      if (!savedUser) return;

      const me = JSON.parse(savedUser);

      const mySnap = await getDocs(
        query(collection(db, "users"), where("phone", "==", me.phone))
      );

      if (mySnap.empty) return;

      const myData = mySnap.docs[0].data();
      const friendPhones: string[] = myData.friends || [];

      if (friendPhones.length === 0) {
        setFriends([]);
        return;
      }

      const allUsersSnap = await getDocs(collection(db, "users"));

      const friendList: Friend[] = allUsersSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as any) }))
        .filter((u: any) => friendPhones.includes(u.phone));

      setFriends(friendList);
    } catch (err) {
      console.log("LOAD FRIENDS ERR:", err);
    } finally {
      setLoading(false);
    }
  };

  // =====================
  // TOGGLE SELECT
  // =====================

  const toggleSelect = (phone: string) => {
    setSelectedFriends((prev) =>
      prev.includes(phone)
        ? prev.filter((p) => p !== phone)
        : [...prev, phone]
    );
  };

  // =====================
  // CREATE GROUP
  // =====================

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      Alert.alert("Error", "Please enter a group name");
      return;
    }

    if (selectedFriends.length < 1) {
      Alert.alert("Error", "Select at least 1 friend to add");
      return;
    }

    try {
      setCreating(true);

      const savedUser = await AsyncStorage.getItem("loggedInUser");
      if (!savedUser) return;

      const me = JSON.parse(savedUser);

      const mySnap = await getDocs(
        query(collection(db, "users"), where("phone", "==", me.phone))
      );

      let myName = "Unknown";
      if (!mySnap.empty) myName = mySnap.docs[0].data().name || "Unknown";

      const members = [me.phone, ...selectedFriends];

      await addDoc(collection(db, "groups"), {
        name: groupName.trim(),
        description: groupDesc.trim(),
        members,
        createdBy: me.phone,
        createdByName: myName,
        createdAt: Date.now(),
        lastMessage: "",
        lastMessageTime: Date.now(),
        unreadCount: Object.fromEntries(members.map((p) => [p, 0])),
      });

      Alert.alert("Success", `Group "${groupName}" created!`, [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err) {
      console.log("CREATE GROUP ERR:", err);
      Alert.alert("Error", "Failed to create group");
    } finally {
      setCreating(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">

      {/* BG */}
      <View className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-blue-500/20" />
      <View className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-cyan-400/10" />

      {/* HEADER */}
      <View className="flex-row items-center px-6 pt-5">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/(tabs)/contacts");
          }}
        >
          <BlurView
            intensity={50}
            tint="dark"
            className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-white/10"
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </BlurView>
        </TouchableOpacity>

        <View className="ml-5">
          <Text className="text-3xl font-bold text-white">Create Group</Text>
          <Text className="mt-1 text-sm text-slate-400">
            {selectedFriends.length} member{selectedFriends.length !== 1 ? "s" : ""} selected
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 24, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* GROUP INFO CARD */}
        <BlurView
          intensity={55}
          tint="dark"
          className="overflow-hidden rounded-[30px] border border-white/10 bg-white/10 p-6"
        >
          {/* GROUP ICON */}
          <View className="mb-6 items-center">
            <View className="h-24 w-24 items-center justify-center rounded-full bg-cyan-500/20 border border-cyan-400/30">
              <Ionicons name="people" size={42} color="#67E8F9" />
            </View>
            <Text className="mt-3 text-sm text-slate-400">Group Icon</Text>
          </View>

          {/* GROUP NAME */}
          <Text className="mb-2 text-xs font-bold uppercase text-slate-300">
            Group Name *
          </Text>
          <View className="mb-5 rounded-2xl border border-white/10 bg-white/5 px-4">
            <TextInput
              value={groupName}
              onChangeText={setGroupName}
              placeholder="Enter group name"
              placeholderTextColor="#475569"
              maxLength={40}
              className="py-4 text-base text-white"
            />
          </View>

          {/* DESCRIPTION */}
          <Text className="mb-2 text-xs font-bold uppercase text-slate-300">
            Description (optional)
          </Text>
          <View className="rounded-2xl border border-white/10 bg-white/5 px-4">
            <TextInput
              value={groupDesc}
              onChangeText={setGroupDesc}
              placeholder="What is this group about?"
              placeholderTextColor="#475569"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              maxLength={120}
              className="py-4 text-base text-white"
              style={{ minHeight: 80 }}
            />
          </View>
        </BlurView>

        {/* MEMBERS SECTION */}
        <Text className="mb-4 mt-8 text-xl font-bold text-white">
          Add Members
        </Text>

        {loading ? (
          <View className="mt-8 items-center">
            <ActivityIndicator size="large" color="#67E8F9" />
            <Text className="mt-3 text-slate-400">Loading friends...</Text>
          </View>
        ) : friends.length === 0 ? (
          <BlurView
            intensity={50}
            tint="dark"
            className="overflow-hidden rounded-[28px] border border-white/10 bg-white/10 p-8"
          >
            <View className="items-center">
              <Ionicons name="people-outline" size={60} color="#475569" />
              <Text className="mt-4 text-center text-base font-semibold text-slate-400">
                No friends yet
              </Text>
              <Text className="mt-2 text-center text-sm text-slate-500">
                Add friends first to create a group
              </Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push("/search-users")}
                className="mt-5"
              >
                <BlurView
                  intensity={50}
                  tint="dark"
                  className="overflow-hidden rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-6 py-3"
                >
                  <Text className="font-bold text-cyan-300">Find Friends</Text>
                </BlurView>
              </TouchableOpacity>
            </View>
          </BlurView>
        ) : (
          <View>
            {friends.map((friend) => {
              const isSelected = selectedFriends.includes(friend.phone);

              return (
                <TouchableOpacity
                  key={friend.id}
                  activeOpacity={0.8}
                  onPress={() => toggleSelect(friend.phone)}
                  className="mb-4"
                >
                  <BlurView
                    intensity={55}
                    tint="dark"
                    className={`overflow-hidden rounded-[28px] border p-5 ${
                      isSelected
                        ? "border-cyan-400/40 bg-cyan-400/5"
                        : "border-white/10 bg-white/10"
                    }`}
                  >
                    <View className="flex-row items-center">

                      {/* AVATAR */}
                      <View
                        className={`h-14 w-14 items-center justify-center rounded-full ${
                          isSelected ? "bg-cyan-500" : "bg-cyan-500/20"
                        }`}
                      >
                        {isSelected ? (
                          <Ionicons name="checkmark" size={24} color="white" />
                        ) : (
                          <Ionicons name="person" size={24} color="#67E8F9" />
                        )}
                      </View>

                      {/* INFO */}
                      <View className="ml-4 flex-1">
                        <Text className="text-base font-bold text-white">
                          {friend.name}
                        </Text>
                        <Text className="mt-1 text-sm text-slate-400">
                          +91 {friend.phone}
                        </Text>
                        {friend.city ? (
                          <Text className="mt-1 text-xs text-slate-500">
                            {friend.city}
                          </Text>
                        ) : null}
                      </View>

                      {/* CHECKBOX */}
                      <View
                        className={`h-7 w-7 items-center justify-center rounded-full border-2 ${
                          isSelected
                            ? "border-cyan-400 bg-cyan-400"
                            : "border-slate-600 bg-transparent"
                        }`}
                      >
                        {isSelected && (
                          <Ionicons name="checkmark" size={16} color="white" />
                        )}
                      </View>
                    </View>
                  </BlurView>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* CREATE BUTTON — fixed at bottom */}
      {selectedFriends.length > 0 && groupName.trim() && (
        <View className="absolute bottom-8 left-5 right-5">
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleCreateGroup}
            disabled={creating}
          >
            <BlurView
              intensity={80}
              tint="dark"
              className={`overflow-hidden rounded-[28px] border py-5 ${
                creating
                  ? "border-cyan-400/10 bg-cyan-400/5"
                  : "border-cyan-400/30 bg-cyan-400/10"
              }`}
            >
              {creating ? (
                <ActivityIndicator color="#67E8F9" />
              ) : (
                <View className="flex-row items-center justify-center">
                  <Ionicons name="people-circle" size={22} color="#67E8F9" />
                  <Text className="ml-2 text-lg font-bold text-cyan-300">
                    Create Group ({selectedFriends.length + 1} members)
                  </Text>
                </View>
              )}
            </BlurView>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}
