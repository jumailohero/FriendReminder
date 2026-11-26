import React, { useEffect, useRef } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { BlurView } from "expo-blur";

import { Ionicons } from "@expo/vector-icons";

import { router } from "expo-router";

import { useFriendStore } from "../hooks/useFriendStore";

export default function FriendRequestsScreen() {
  const {
    requests,
    isLoading,
    subscribeRequests,
    acceptRequest,
    rejectRequest,
  } = useFriendStore();

  const unsubscribeRef = useRef<(() => void) | null>(null);

  // =====================
  // REAL-TIME SUBSCRIBE
  // =====================

  useEffect(() => {
    let mounted = true;

    const setup = async () => {
      const unsub = await subscribeRequests();
      if (mounted && unsub) {
        unsubscribeRef.current = unsub;
      }
    };

    setup();

    return () => {
      mounted = false;
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
        unsubscribeRef.current = null;
      }
    };
  }, []);

  // =====================
  // ACCEPT HANDLER
  // =====================

  const handleAccept = (item: any) => {
    Alert.alert(
      "Accept Request",
      `Accept friend request from ${item.senderName}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Accept",
          onPress: async () => {
            await acceptRequest(item);
            Alert.alert("Success", `You and ${item.senderName} are now friends!`);
          },
        },
      ]
    );
  };

  // =====================
  // REJECT HANDLER
  // =====================

  const handleReject = (item: any) => {
    Alert.alert(
      "Reject Request",
      `Reject friend request from ${item.senderName}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reject",
          style: "destructive",
          onPress: () => rejectRequest(item.id),
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">

      {/* BG */}
      <View className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-blue-500/20" />
      <View className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-cyan-400/10" />

      {/* HEADER */}
      <View className="flex-row items-center px-6 pt-5">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/(tabs)/contacts");
            }
          }}
        >
          <BlurView
            intensity={50}
            tint="dark"
            className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/10"
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </BlurView>
        </TouchableOpacity>

        <View className="ml-5 flex-1">
          <Text className="text-3xl font-bold text-white">
            Friend Requests
          </Text>
          <Text className="mt-1 text-sm text-slate-400">
            {requests.length} pending request{requests.length !== 1 ? "s" : ""}
          </Text>
        </View>
      </View>

      {/* LOADING */}
      {isLoading && requests.length === 0 && (
        <View className="mt-16 items-center">
          <ActivityIndicator size="large" color="#67E8F9" />
          <Text className="mt-4 text-slate-400">Loading requests...</Text>
        </View>
      )}

      {/* LIST */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 30,
          paddingBottom: 100,
        }}
      >
        {requests.map((item) => (
          <BlurView
            key={item.id}
            intensity={55}
            tint="dark"
            className="mb-5 overflow-hidden rounded-[32px] border border-white/10 bg-white/10 p-5"
          >
            <View className="flex-row items-center">

              {/* AVATAR */}
              <View className="h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
                <Ionicons name="person" size={28} color="#4ADE80" />
              </View>

              {/* INFO */}
              <View className="ml-4 flex-1">
                <Text className="text-lg font-bold text-white">
                  {item.senderName || "Unknown User"}
                </Text>
                <Text className="mt-1 text-sm text-slate-400">
                  +91 {item.senderPhone}
                </Text>
                <View className="mt-2 self-start rounded-full bg-green-500/10 px-3 py-1">
                  <Text className="text-xs font-bold text-green-300">
                    Wants to connect
                  </Text>
                </View>
              </View>
            </View>

            {/* ACTION BUTTONS */}
            <View className="mt-5 flex-row gap-3">

              {/* ACCEPT */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleAccept(item)}
                className="flex-1"
              >
                <BlurView
                  intensity={60}
                  tint="dark"
                  className="items-center justify-center overflow-hidden rounded-2xl border border-green-400/30 bg-green-400/10 py-4"
                >
                  <View className="flex-row items-center">
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color="#4ADE80"
                    />
                    <Text className="ml-2 font-bold text-green-300">
                      Accept
                    </Text>
                  </View>
                </BlurView>
              </TouchableOpacity>

              {/* REJECT */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleReject(item)}
                className="flex-1"
              >
                <BlurView
                  intensity={60}
                  tint="dark"
                  className="items-center justify-center overflow-hidden rounded-2xl border border-red-400/30 bg-red-400/10 py-4"
                >
                  <View className="flex-row items-center">
                    <Ionicons name="close-circle" size={18} color="#F87171" />
                    <Text className="ml-2 font-bold text-red-400">
                      Decline
                    </Text>
                  </View>
                </BlurView>
              </TouchableOpacity>
            </View>
          </BlurView>
        ))}

        {/* EMPTY */}
        {!isLoading && requests.length === 0 && (
          <View className="mt-24 items-center">
            <Ionicons name="people-outline" size={70} color="#475569" />
            <Text className="mt-5 text-lg font-semibold text-slate-400">
              No pending requests
            </Text>
            <Text className="mt-2 text-center text-sm text-slate-500">
              When someone sends you a friend request, it will appear here
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
