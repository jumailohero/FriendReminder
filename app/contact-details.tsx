import React, {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useChatStore } from "../hooks/useChatStore";

export default function ContactDetailsScreen() {
  const {
    messages,
    isLoading,
    myPhone,
    getOrCreateConversation,
    sendMessage,
    subscribeMessages,
    toggleMessageStatus,
  } = useChatStore();

  const params = useLocalSearchParams();
  const receiverPhone = String(params.contactId || params.receiverPhone || "");
  const name = String(params.name || "Contact");
  const presetConvId = String(params.conversationId || "");

  const [conversationId, setConversationId] = useState(presetConvId);
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("normal");
  const [type, setType] = useState<"text" | "reminder">("text");
  const [convLoading, setConvLoading] = useState(true);

  // Date/time picker states
  const [showDateModal, setShowDateModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pickerStep, setPickerStep] = useState<"date" | "time">("date");

  const scrollRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // =====================
  // SETUP CONVERSATION
  // =====================

  useEffect(() => {
    let mounted = true;

    const setup = async () => {
      setConvLoading(true);
      let convId = presetConvId;

      if (!convId && receiverPhone) {
        const id = await getOrCreateConversation(receiverPhone, name);
        if (!mounted || !id) {
          setConvLoading(false);
          return;
        }
        convId = id;
      }

      setConversationId(convId);

      const unsub = await subscribeMessages(convId);
      if (mounted && unsub) unsubscribeRef.current = unsub;

      setConvLoading(false);
    };

    setup();

    return () => {
      mounted = false;
      unsubscribeRef.current?.();
    };
  }, [receiverPhone]);

  const chatMessages = messages[conversationId] || [];

  useEffect(() => {
    if (chatMessages.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
    }
  }, [chatMessages.length]);

  // =====================
  // SEND MESSAGE
  // =====================

  const handleSend = async () => {
    if (!message.trim() || !conversationId) return;

    const reminderTime =
      type === "reminder" ? selectedDate.toLocaleString() : "";

    await sendMessage(
      conversationId,
      receiverPhone,
      name,
      message.trim(),
      type,
      priority,
      reminderTime
    );

    setMessage("");
    setPriority("normal");
    setType("text");
    setSelectedDate(new Date());
  };

  // =====================
  // DATE PICKER FLOW
  // =====================

  const openDatePicker = () => {
    setPickerStep("date");
    setShowDatePicker(true);
  };

  const handleDateChange = (_: any, date?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
      if (date) {
        setSelectedDate(date);
        // After date, open time picker
        setTimeout(() => {
          setPickerStep("time");
          setShowTimePicker(true);
        }, 200);
      }
    } else {
      if (date) setSelectedDate(date);
    }
  };

  const handleTimeChange = (_: any, date?: Date) => {
    if (Platform.OS === "android") {
      setShowTimePicker(false);
      if (date) setSelectedDate(date);
    } else {
      if (date) setSelectedDate(date);
    }
  };

  const formatDateTime = (date: Date) => {
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // =====================
  // PRIORITY STYLE
  // =====================

  const getPriorityStyle = (p: string) => {
    if (p === "emergency")
      return { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/30" };
    if (p === "important")
      return { bg: "bg-yellow-400/10", text: "text-yellow-300", border: "border-yellow-400/30" };
    return { bg: "bg-cyan-400/10", text: "text-cyan-300", border: "border-cyan-400/30" };
  };

  if (convLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#020617]">
        <ActivityIndicator size="large" color="#67E8F9" />
        <Text className="mt-4 text-slate-400">Setting up chat...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">

      {/* BG blobs */}
      <View className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-blue-500/20" />
      <View className="absolute -right-20 top-[40%] h-72 w-72 rounded-full bg-cyan-400/10" />

      {/* ==================== HEADER ==================== */}
      <BlurView
        intensity={45}
        tint="dark"
        className="mx-5 mt-5 overflow-hidden rounded-[32px] border border-white/10 bg-white/10 px-5 py-4"
      >
        <View className="flex-row items-center">

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              if (router.canGoBack()) router.back();
              else router.replace("/(tabs)/reminder");
            }}
            className="h-12 w-12 items-center justify-center rounded-full bg-white/10"
          >
            <Ionicons name="arrow-back" size={22} color="white" />
          </TouchableOpacity>

          <View className="ml-4 h-14 w-14 items-center justify-center rounded-full bg-cyan-500/20">
            <Ionicons name="person" size={28} color="#67E8F9" />
          </View>

          <View className="ml-4 flex-1">
            <Text numberOfLines={1} className="text-xl font-bold text-white">
              {name}
            </Text>
            <View className="mt-1 flex-row items-center">
              <View className="h-2 w-2 rounded-full bg-green-400" />
              <Text className="ml-2 text-sm text-green-400">Active now</Text>
            </View>
          </View>

          {/* Reminder toggle button in header */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setType(type === "text" ? "reminder" : "text")}
            className={`rounded-2xl border px-3 py-2 ${
              type === "reminder"
                ? "border-cyan-400/30 bg-cyan-400/10"
                : "border-white/10 bg-white/5"
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                type === "reminder" ? "text-cyan-300" : "text-slate-400"
              }`}
            >
              {type === "reminder" ? "🔔 Reminder" : "💬 Message"}
            </Text>
          </TouchableOpacity>
        </View>
      </BlurView>

      {/* ==================== MESSAGES ==================== */}
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() =>
          scrollRef.current?.scrollToEnd({ animated: true })
        }
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 20,
        }}
      >
        {chatMessages.map((item) => {
          const isMe = item.senderPhone === myPhone;
          const styles = getPriorityStyle(item.priority || "normal");

          return (
            <View
              key={item.id}
              className={`mb-4 ${isMe ? "items-end" : "items-start"}`}
            >
              {!isMe && (
                <Text className="mb-1 ml-3 text-xs text-slate-500">
                  {item.senderName}
                </Text>
              )}

              <BlurView
                intensity={55}
                tint="dark"
                className={`max-w-[82%] overflow-hidden rounded-[24px] border ${
                  item.color || "border-cyan-400/30"
                } bg-white/10 px-4 py-4`}
              >
                <Text className="text-base leading-6 text-white">{item.text}</Text>

                {/* Reminder fields */}
                {item.type === "reminder" && (
                  <>
                    <View className="mt-2 flex-row items-center">
                      <Ionicons name="alarm" size={13} color="#67E8F9" />
                      <Text className="ml-1 text-xs font-bold text-cyan-300">
                        REMINDER
                      </Text>
                    </View>

                    {item.reminderTime ? (
                      <View className="mt-2 flex-row items-center">
                        <Ionicons name="calendar" size={13} color="#94A3B8" />
                        <Text className="ml-1 text-xs text-slate-400">
                          {item.reminderTime}
                        </Text>
                      </View>
                    ) : null}

                    <View
                      className={`mt-2 self-start rounded-full border px-3 py-1 ${styles.bg} ${styles.border}`}
                    >
                      <Text className={`text-xs font-semibold uppercase ${styles.text}`}>
                        {item.priority}
                      </Text>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() =>
                        toggleMessageStatus(
                          conversationId,
                          item.id,
                          item.status || "pending"
                        )
                      }
                      className={`mt-2 self-start rounded-full px-3 py-2 ${
                        item.status === "done" ? "bg-emerald-400/10" : "bg-red-400/10"
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          item.status === "done" ? "text-emerald-300" : "text-red-300"
                        }`}
                      >
                        {item.status === "done" ? "✓ Done" : "⏳ Pending"}
                      </Text>
                    </TouchableOpacity>
                  </>
                )}

                {/* Time + seen */}
                <View className="mt-2 flex-row items-center justify-end">
                  <Text className="text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                  {isMe && (
                    <Ionicons
                      name="checkmark-done"
                      size={15}
                      color={item.seen ? "#34D399" : "#64748B"}
                      style={{ marginLeft: 4 }}
                    />
                  )}
                </View>
              </BlurView>
            </View>
          );
        })}

        {chatMessages.length === 0 && (
          <View className="mt-32 items-center">
            <Ionicons name="chatbubble-ellipses-outline" size={70} color="#475569" />
            <Text className="mt-5 text-lg font-semibold text-slate-400">
              No messages yet
            </Text>
            <Text className="mt-2 text-center text-sm text-slate-500">
              Send a message or reminder to {name}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* ==================== INPUT AREA ==================== */}
      {/* KeyboardAvoidingView wraps ONLY the bottom bar — pushes it above keyboard */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <View className="bg-[#020617] px-4 pb-4 pt-2">

          {/* PRIORITY CHIPS — shown only in reminder mode */}
          {type === "reminder" && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 10 }}
              keyboardShouldPersistTaps="handled"
            >
              {["normal", "important", "emergency"].map((item) => {
                const active = priority === item;
                const styles = getPriorityStyle(item);

                return (
                  <TouchableOpacity
                    key={item}
                    activeOpacity={0.8}
                    onPress={() => setPriority(item)}
                    className="mr-3"
                  >
                    <View
                      className={`rounded-full border px-5 py-2 ${
                        active ? styles.border + " " + styles.bg : "border-white/10 bg-white/10"
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold uppercase ${
                          active ? styles.text : "text-slate-300"
                        }`}
                      >
                        {item}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}

          {/* DATE/TIME ROW — shown only in reminder mode */}
          {type === "reminder" && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={openDatePicker}
              className="mb-3 flex-row items-center rounded-2xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-3"
            >
              <Ionicons name="calendar-outline" size={18} color="#67E8F9" />
              <Text className="ml-2 flex-1 text-sm text-cyan-300">
                {formatDateTime(selectedDate)}
              </Text>
              <Ionicons name="chevron-down" size={16} color="#67E8F9" />
            </TouchableOpacity>
          )}

          {/* INPUT BAR */}
          <View className="overflow-hidden rounded-[30px] border border-white/10 bg-white/8">
            <BlurView intensity={65} tint="dark">
              <View className="flex-row items-end px-3 py-2">

                {/* Alarm toggle */}
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setType(type === "text" ? "reminder" : "text")}
                  className={`mb-1 mr-2 h-11 w-11 items-center justify-center rounded-full ${
                    type === "reminder" ? "bg-cyan-500/25" : "bg-white/5"
                  }`}
                >
                  <Ionicons
                    name="alarm"
                    size={21}
                    color={type === "reminder" ? "#67E8F9" : "#64748B"}
                  />
                </TouchableOpacity>

                {/* Text input */}
                <TextInput
                  ref={inputRef}
                  value={message}
                  onChangeText={setMessage}
                  placeholder={
                    type === "reminder" ? "Write reminder..." : "Type a message..."
                  }
                  placeholderTextColor="#475569"
                  multiline
                  className="flex-1 py-2 text-base text-white"
                  style={{ maxHeight: 100 }}
                />

                {/* Mic */}
                <TouchableOpacity
                  activeOpacity={0.8}
                  className="mb-1 ml-2 h-11 w-11 items-center justify-center rounded-full bg-white/5"
                >
                  <Ionicons name="mic" size={20} color="#64748B" />
                </TouchableOpacity>

                {/* Send */}
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleSend}
                  disabled={!message.trim()}
                  className={`mb-1 ml-2 h-12 w-12 items-center justify-center rounded-full ${
                    message.trim() ? "bg-cyan-500" : "bg-slate-800"
                  }`}
                >
                  <Ionicons name="send" size={19} color="white" />
                </TouchableOpacity>
              </View>
            </BlurView>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* ==================== DATE PICKER (Android) ==================== */}
      {showDatePicker && Platform.OS === "android" && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={handleDateChange}
        />
      )}

      {showTimePicker && Platform.OS === "android" && (
        <DateTimePicker
          value={selectedDate}
          mode="time"
          display="default"
          onChange={handleTimeChange}
        />
      )}

      {/* ==================== DATE PICKER MODAL (iOS) ==================== */}
      {Platform.OS === "ios" && (
        <Modal
          visible={showDatePicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <View className="flex-1 justify-end">
            <BlurView
              intensity={80}
              tint="dark"
              className="overflow-hidden rounded-t-[30px] border-t border-white/10"
            >
              <View className="px-6 pb-10 pt-4">
                <View className="mb-4 flex-row items-center justify-between">
                  <Text className="text-lg font-bold text-white">
                    Set Reminder Time
                  </Text>
                  <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                    <Text className="font-bold text-cyan-400">Done</Text>
                  </TouchableOpacity>
                </View>

                <DateTimePicker
                  value={selectedDate}
                  mode="datetime"
                  display="spinner"
                  minimumDate={new Date()}
                  onChange={(_, date) => {
                    if (date) setSelectedDate(date);
                  }}
                  textColor="white"
                  style={{ height: 180 }}
                />
              </View>
            </BlurView>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}
