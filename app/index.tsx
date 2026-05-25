import { Redirect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text, View, ActivityIndicator } from "react-native";

export default function Index() {
  // Future me yahan Firebase auth check hoga

  const isLoggedIn = false;

  if (isLoggedIn) {
    return <Redirect href="/(tabs)/reminder" />;
  }

  return (
    <>
      <Redirect href="/(auth)/login" />

      {/* Splash UI */}
      <SafeAreaView className="flex-1 bg-red">
        <View className="flex-1 items-center justify-center px-6">
          
          {/* App Logo Circle */}
          <View className="h-28 w-28 items-center justify-center rounded-full bg-blue-500 shadow-lg">
            <Text className="text-4xl font-bold text-white">
              FR
            </Text>
          </View>

          {/* App Name */}
          <Text className="mt-6 text-3xl font-bold text-gray-900">
            Friendly Reminder
          </Text>

          {/* Subtitle */}
          <Text className="mt-2 text-center text-base text-gray-500">
            Never miss important moments with friends and family.
          </Text>

          {/* Loader */}
          <View className="mt-10">
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        </View>
      </SafeAreaView>
    </>
  );
}