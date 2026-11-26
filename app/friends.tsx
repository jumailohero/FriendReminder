import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  BlurView,
} from "expo-blur";

import {
  Ionicons,
} from "@expo/vector-icons";

import {
  router,
} from "expo-router";

import AsyncStorage
from "@react-native-async-storage/async-storage";

import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import {
  db,
} from "../lib/firebase";

interface FriendType {
  id: string;
  name: string;
  phone: string;
  city?: string;
  bio?: string;
}

export default function FriendsScreen() {

  const [
    friends,
    setFriends,
  ] = useState<FriendType[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  useEffect(() => {

    loadFriends();

  }, []);

  const loadFriends =
    async () => {

      try {

        setLoading(true);

        const savedUser =
          await AsyncStorage.getItem(
            "loggedInUser"
          );

        if (!savedUser) {

          setLoading(false);

          return;
        }

        const me =
          JSON.parse(savedUser);

        const myUserSnap =
          await getDocs(
            query(
              collection(
                db,
                "users"
              ),
              where(
                "phone",
                "==",
                me.phone
              )
            )
          );

        if (
          myUserSnap.empty
        ) {

          setLoading(false);

          return;
        }

        const myData =
          myUserSnap.docs[0].data();

        const friendPhones =
          myData.friends || [];

        if (
          friendPhones.length === 0
        ) {

          setFriends([]);

          setLoading(false);

          return;
        }

        const allUsers =
          await getDocs(
            collection(
              db,
              "users"
            )
          );

        const friendUsers =
          allUsers.docs

            .map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }))

            .filter(
              (user: any) =>
                friendPhones.includes(
                  user.phone
                )
            );

        setFriends(
          friendUsers as FriendType[]
        );

      } catch (error) {

        console.log(
          "FRIENDS ERROR:",
          error
        );

      } finally {

        setLoading(false);
      }
    };

  return (

    <SafeAreaView
      className="flex-1 bg-[#020617]"
    >

      <View className="px-6 pt-5">

        <View className="flex-row items-center">

          <TouchableOpacity
            onPress={() =>
              router.back()
            }
          >

            <Ionicons
              name="arrow-back"
              size={26}
              color="white"
            />

          </TouchableOpacity>

          <Text className="ml-4 text-3xl font-bold text-white">

            Friends

          </Text>

        </View>

      </View>

      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingBottom: 150,
        }}
      >

        {loading && (

          <ActivityIndicator
            size="large"
            color="#67E8F9"
          />
        )}

        {!loading &&
          friends.map(
            (friend) => (

              <TouchableOpacity
                key={friend.id}
                activeOpacity={0.8}
                className="mb-5"
                onPress={() =>
                  router.push({

                    pathname:
                      "/friend-profile",

                    params: {
                      phone:
                        friend.phone,
                    },
                  })
                }
              >

                <BlurView
                  intensity={55}
                  tint="dark"
                  className="overflow-hidden rounded-[30px] border border-white/10 bg-white/10 p-5"
                >

                  <View className="flex-row items-center">

                    <View className="h-16 w-16 items-center justify-center rounded-full bg-cyan-500/20">

                      <Ionicons
                        name="person"
                        size={28}
                        color="#67E8F9"
                      />

                    </View>

                    <View className="ml-4 flex-1">

                      <Text className="text-lg font-bold text-white">

                        {friend.name}

                      </Text>

                      <Text className="mt-1 text-sm text-slate-400">

                        {friend.phone}

                      </Text>

                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={22}
                      color="#94A3B8"
                    />

                  </View>

                </BlurView>

              </TouchableOpacity>
            )
          )}

        {!loading &&
          friends.length === 0 && (

          <View className="mt-24 items-center">

            <Ionicons
              name="people-outline"
              size={70}
              color="#475569"
            />

            <Text className="mt-5 text-lg text-slate-400">

              No friends yet
            </Text>

          </View>
        )}

      </ScrollView>

    </SafeAreaView>
  );
}