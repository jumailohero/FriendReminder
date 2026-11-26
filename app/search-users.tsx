import React, { useMemo, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { BlurView } from 'expo-blur';

import { Ionicons } from '@expo/vector-icons';

import { router } from 'expo-router';

import { useContacts } from '../hooks/useContacts';

import {
  useFriendStore,
} from "../hooks/useFriendStore";

export default function SearchUsersScreen() {
  const {
    contacts,
    fetchContacts,
    loading,
  } = useContacts();

  const {
    sendRequest,
  } = useFriendStore();

  const [search, setSearch] = useState('');

  // ======================
  // APP USERS ONLY
  // ======================

  const appUsers = useMemo(() => {
    return contacts.filter((item) => item.isAppUser);
  }, [contacts]);

  // ======================
  // FILTER
  // ======================

  const filteredUsers = useMemo(() => {
    if (!search.trim()) {
      return appUsers;
    }

    return appUsers.filter(
      (item) =>
        item.name
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        item.phoneNumber
          ?.toLowerCase()
          .includes(search.toLowerCase())
    );
  }, [appUsers, search]);

  return (
    <SafeAreaView className="flex-1 bg-[#020617]">
      {/* BG */}

      <View className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-cyan-500/20" />

      <View className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-blue-500/10" />

      {/* HEADER */}

      <View className="flex-row items-center px-6 pt-5">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/(tabs)/contacts');
            }
          }}>
          <BlurView
            intensity={50}
            tint="dark"
            className="h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/10">
            <Ionicons name="arrow-back" size={24} color="white" />
          </BlurView>
        </TouchableOpacity>

        <Text className="ml-5 text-3xl font-bold text-white">Friendly Reminder&apos;s App Users</Text>
      </View>

      {/* SYNC BUTTON */}

      <View className="px-6 pt-6">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={async () => {
            await fetchContacts();
          }}>
          <BlurView
            intensity={50}
            tint="dark"
            className="overflow-hidden rounded-2xl border border-green-400/20 bg-green-400/10 px-5 py-4">
            <View className="flex-row items-center justify-center">
              {loading ? (
                <ActivityIndicator color="#4ADE80" />
              ) : (
                <Ionicons name="sync" size={20} color="#4ADE80" />
              )}

              <Text className="ml-2 font-bold text-green-300">Sync Contacts</Text>
            </View>
          </BlurView>
        </TouchableOpacity>
      </View>

      {/* SEARCH */}

      <View className="px-6 pt-6">
        <BlurView
          intensity={60}
          tint="dark"
          className="overflow-hidden rounded-[30px] border border-white/10 bg-white/10 px-5 py-4">
          <View className="flex-row items-center">
            <Ionicons name="search" size={22} color="#94A3B8" />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search app users..."
              placeholderTextColor="#94A3B8"
              className="ml-3 flex-1 text-base text-white"
            />
          </View>
        </BlurView>
      </View>

      {/* USERS */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 150,
        }}>
        {/* LOADING */}

        {loading && (
          <View className="mt-10">
            <ActivityIndicator size="large" color="#67E8F9" />
          </View>
        )}

        {/* USERS LIST */}

        {!loading &&
          filteredUsers.map((item: any) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.8}
              className="mb-5"
          onPress={() =>
  sendRequest(
    item.phoneNumber,
    item.name
  )
}>
              <BlurView
                intensity={55}
                tint="dark"
                className="overflow-hidden rounded-[30px] border border-cyan-400/20 bg-white/10 p-5"
              >
                <View className="flex-row items-center">
                  {/* IMAGE */}

                  {item.image ? (
                    <Image
                      source={{
                        uri: item.image,
                      }}
                      className="h-16 w-16 rounded-full"
                    />
                  ) : (
                    <View className="h-16 w-16 items-center justify-center rounded-full bg-cyan-500/20">
                      <Ionicons name="person" size={28} color="#67E8F9" />
                    </View>
                  )}

                  {/* INFO */}

                  <View className="ml-4 flex-1">
                    <Text className="text-lg font-bold text-white">{item.name}</Text>

                    <Text className="mt-1 text-sm text-cyan-300">{item.phoneNumber}</Text>

                    <View className="mt-2 self-start rounded-full bg-green-500/10 px-3 py-1">
                      <Text className="text-xs font-bold text-green-300">On Friendly Reminder</Text>
                    </View>
                  </View>

                  {/* ADD FRIEND BUTTON */}
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() =>
                      sendRequest(
                        item.phoneNumber,
                        item.name
                      )
                    }
                  >
                    <BlurView
                      intensity={50}
                      tint="dark"
                      className="overflow-hidden rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2"
                    >
                      <Text className="font-bold text-cyan-300">
                        Add Friend
                      </Text>
                    </BlurView>
                  </TouchableOpacity>

                </View>
              </BlurView>
            </TouchableOpacity>
          ))}

        {/* EMPTY STATE */}

        {!loading && filteredUsers.length === 0 && (
          <View className="mt-24 items-center">
            <Ionicons name="people-outline" size={70} color="#475569" />

            <Text className="mt-5 text-lg font-semibold text-slate-400">No app users found</Text>

            <Text className="mt-2 text-center text-slate-500">
              Sync contacts to find friends using Friendly Reminder
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}