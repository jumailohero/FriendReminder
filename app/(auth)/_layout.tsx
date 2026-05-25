import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "fade",
        contentStyle: {
          backgroundColor: "#080c14",
        },
      }}
    >
      
      <Stack.Screen name="login" />

    
      <Stack.Screen name="otp" />

      
      <Stack.Screen name="profile-setup" />
    </Stack>
  );
}