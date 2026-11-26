import React, {
  useEffect,
  useState,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  Ionicons,
} from "@expo/vector-icons";

import {
  router,
  useLocalSearchParams,
} from "expo-router";

import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import {
  db,
} from "../lib/firebase";

export default function FriendProfileScreen() {

  const params =
    useLocalSearchParams();

  const phone =
    String(
      params.phone || ""
    );

  const [
    friend,
    setFriend,
  ] = useState<any>(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  useEffect(() => {

    loadFriend();

  }, []);

  const loadFriend =
    async () => {

      try {

        const snap =
          await getDocs(
            query(
              collection(
                db,
                "users"
              ),
              where(
                "phone",
                "==",
                phone
              )
            )
          );

        if (
          !snap.empty
        ) {

          setFriend(
            snap.docs[0].data()
          );
        }

      } catch (error) {

        console.log(error);

      } finally {

        setLoading(false);
      }
    };

  if (loading) {

    return (

      <SafeAreaView
        className="flex-1 items-center justify-center bg-[#020617]"
      >

        <ActivityIndicator
          size="large"
          color="#67E8F9"
        />

      </SafeAreaView>
    );
  }

  return (

    <SafeAreaView
      className="flex-1 bg-[#020617]"
    >

      <View className="p-6">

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

        <View className="mt-8 items-center">

          <View className="h-28 w-28 items-center justify-center rounded-full bg-cyan-500/20">

            <Ionicons
              name="person"
              size={50}
              color="#67E8F9"
            />

          </View>

          <Text className="mt-5 text-3xl font-bold text-white">

            {friend?.name}
          </Text>

          <Text className="mt-2 text-slate-400">

            {friend?.phone}
          </Text>

          <Text className="mt-2 text-slate-400">

            {friend?.city ||
              "No city"}
          </Text>

          <Text className="mt-4 text-center text-slate-300">

            {friend?.bio ||
              "No bio"}
          </Text>

        </View>

        <TouchableOpacity
          className="mt-10 rounded-2xl bg-cyan-500 py-4"
          onPress={() =>
            router.push({

              pathname:
                "/contact-details",

              params: {

                contactId:
                  friend.phone,

                name:
                  friend.name,
              },
            })
          }
        >

          <Text className="text-center font-bold text-white">

            Send Reminder
          </Text>

        </TouchableOpacity>

      </View>

    </SafeAreaView>
  );
}