import React, {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { BlurView } from "expo-blur";

import { Ionicons } from "@expo/vector-icons";

import { router } from "expo-router";

import { useChatStore } from "../../hooks/useChatStore";

import { useFriendStore } from "../../hooks/useFriendStore";

export default function ContactsScreen() {
  const {
    conversations,
    isLoading,
    myPhone,
    subscribeConversations,
  } = useChatStore();

  const {
    requests,
    subscribeRequests,
  } = useFriendStore();

  const [search, setSearch] = useState("");

  const convUnsubRef = useRef<(() => void) | null>(null);
  const friendUnsubRef = useRef<(() => void) | null>(null);

  // =====================
  // REAL-TIME SUBSCRIBE
  // =====================

  useEffect(() => {
    let mounted = true;

    const setup = async () => {
      const [cUnsub, fUnsub] = await Promise.all([
        subscribeConversations(),
        subscribeRequests(),
      ]);

      if (mounted) {
        if (cUnsub) convUnsubRef.current = cUnsub;
        if (fUnsub) friendUnsubRef.current = fUnsub;
      }
    };

    setup();

    return () => {
      mounted = false;
      convUnsubRef.current?.();
      friendUnsubRef.current?.();
    };
  }, []);

  // =====================
  // FILTER CONVERSATIONS
  // =====================

  const filteredConversations = conversations.filter((conv) => {
    if (!search.trim()) return true;

    // Get the other person's name
    const otherPhone = conv.participants.find((p) => p !== myPhone) || "";
    const otherName = conv.participantNames?.[otherPhone] || otherPhone;

    return (
      otherName.toLowerCase().includes(search.toLowerCase()) ||
      conv.lastMessage.toLowerCase().includes(search.toLowerCase())
    );
  });

  // Get unread count for me in a conversation
  const getMyUnread = (conv: any) => {
    if (!myPhone || !conv.unreadCount) return 0;
    return conv.unreadCount[myPhone] || 0;
  };

  // Get time string
  const formatTime = (timestamp: number) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return "Now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000)
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

    return date.toLocaleDateString([], { day: "numeric", month: "short" });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">

      {/* BG */}
      <View className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-blue-500/20" />
      <View className="absolute -right-20 top-[40%] h-72 w-72 rounded-full bg-cyan-400/10" />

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
              <Text className="text-4xl font-bold text-white">Contacts</Text>
              <Text className="mt-1 text-sm text-slate-400">
                {conversations.length} conversation
                {conversations.length !== 1 ? "s" : ""}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push("/search-users")}
              className="h-14 w-14 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-400/10"
            >
              <Ionicons name="person-add" size={26} color="#67E8F9" />
            </TouchableOpacity>
          </View>

          {/* SEARCH */}
          <View className="mt-6 flex-row items-center overflow-hidden rounded-[25px] border border-cyan-400/20 bg-white/5 px-5 py-4">
            <Ionicons name="search-outline" size={22} color="#94A3B8" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search conversations..."
              placeholderTextColor="#94A3B8"
              className="ml-3 flex-1 text-base text-white"
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={20} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </View>

          {/* ACTION CHIPS */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: 20 }}
          >
            {/* NEW CHAT */}
            <TouchableOpacity
              activeOpacity={0.8}
              className="mr-3"
              onPress={() => router.push("/search-users")}
            >
              <BlurView
                intensity={40}
                tint="dark"
                className="overflow-hidden rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-5 py-4"
              >
                <View className="flex-row items-center">
                  <Ionicons name="chatbubble" size={18} color="#67E8F9" />
                  <Text className="ml-2 font-semibold text-cyan-300">
                    New Chat
                  </Text>
                </View>
              </BlurView>
            </TouchableOpacity>

            {/* NEW GROUP */}
            <TouchableOpacity
              activeOpacity={0.8}
              className="mr-3"
              onPress={() => router.push("/create-group")}
            >
              <BlurView
                intensity={40}
                tint="dark"
                className="overflow-hidden rounded-2xl border border-yellow-400/20 bg-yellow-400/10 px-5 py-4"
              >
                <View className="flex-row items-center">
                  <Ionicons name="people-circle" size={18} color="#FACC15" />
                  <Text className="ml-2 font-semibold text-yellow-300">
                    New Group
                  </Text>
                </View>
              </BlurView>
            </TouchableOpacity>

            {/* FRIEND REQUESTS */}
            <TouchableOpacity
              activeOpacity={0.8}
              className="mr-3"
              onPress={() => router.push("/friend-requests")}
            >
              <BlurView
                intensity={40}
                tint="dark"
                className="overflow-hidden rounded-2xl border border-green-400/20 bg-green-400/10 px-5 py-4"
              >
                <View className="flex-row items-center">
                  <View className="relative">
                    <Ionicons name="person" size={18} color="#4ADE80" />
                    {requests.length > 0 && (
                      <View className="absolute -right-1 -top-1 h-4 w-4 items-center justify-center rounded-full bg-red-500">
                        <Text className="text-[9px] font-bold text-white">
                          {requests.length > 9 ? "9+" : requests.length}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text className="ml-2 font-semibold text-green-300">
                    Requests ({requests.length})
                  </Text>
                </View>
              </BlurView>
            </TouchableOpacity>
          </ScrollView>
        </BlurView>
      </View>

      {/* LOADING */}
      {isLoading && conversations.length === 0 && (
        <View className="mt-16 items-center">
          <ActivityIndicator size="large" color="#67E8F9" />
        </View>
      )}

      {/* CONVERSATIONS LIST */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 25,
          paddingBottom: 180,
        }}
      >
        {filteredConversations.map((conv) => {
          const otherPhone =
            conv.participants.find((p) => p !== myPhone) || "";
          const otherName =
            conv.participantNames?.[otherPhone] || otherPhone || "Unknown";
          const unread = getMyUnread(conv);

          return (
            <TouchableOpacity
              key={conv.id}
              activeOpacity={0.8}
              className="mb-4"
              onPress={() =>
                router.push({
                  pathname: "/contact-details",
                  params: {
                    contactId: otherPhone,
                    name: otherName,
                    conversationId: conv.id,
                  },
                })
              }
            >
              <BlurView
                intensity={55}
                tint="dark"
                className={`overflow-hidden rounded-[32px] border bg-white/10 p-5 ${
                  unread > 0 ? "border-cyan-400/30" : "border-white/10"
                }`}
              >
                <View className="flex-row items-center">

                  {/* AVATAR */}
                  <View className="relative">
                    <View className="h-16 w-16 items-center justify-center rounded-full bg-cyan-500/20">
                      <Ionicons name="person" size={28} color="#67E8F9" />
                    </View>
                    {/* Online dot */}
                    <View className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-[#020617] bg-green-400" />
                  </View>

                  {/* CONTENT */}
                  <View className="ml-4 flex-1">
                    <View className="flex-row items-center justify-between">
                      <Text
                        numberOfLines={1}
                        className={`text-lg font-bold ${
                          unread > 0 ? "text-white" : "text-slate-200"
                        }`}
                      >
                        {otherName}
                      </Text>

                      <Text className="text-xs text-slate-400">
                        {formatTime(conv.lastMessageTime)}
                      </Text>
                    </View>

                    <View className="mt-1 flex-row items-center justify-between">
                      <Text
                        numberOfLines={1}
                        className={`flex-1 text-sm ${
                          unread > 0 ? "font-semibold text-white" : "text-slate-400"
                        }`}
                      >
                        {conv.lastMessageSender === myPhone
                          ? `You: ${conv.lastMessage}`
                          : conv.lastMessage || "No messages yet"}
                      </Text>

                      {/* UNREAD BADGE */}
                      {unread > 0 && (
                        <View className="ml-3 h-6 min-w-[24px] items-center justify-center rounded-full bg-cyan-500 px-1">
                          <Text className="text-xs font-bold text-white">
                            {unread > 99 ? "99+" : unread}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </BlurView>
            </TouchableOpacity>
          );
        })}

        {/* EMPTY */}
        {!isLoading && filteredConversations.length === 0 && (
          <View className="mt-24 items-center">
            <Ionicons name="chatbubbles-outline" size={70} color="#475569" />
            <Text className="mt-5 text-lg font-semibold text-slate-400">
              No conversations yet
            </Text>
            <Text className="mt-2 text-center text-sm text-slate-500">
              Search for friends and start a conversation
            </Text>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push("/search-users")}
              className="mt-6"
            >
              <BlurView
                intensity={50}
                tint="dark"
                className="overflow-hidden rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-6 py-4"
              >
                <Text className="font-bold text-cyan-300">Find Friends</Text>
              </BlurView>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
