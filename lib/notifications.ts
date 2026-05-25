import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission() {

  const { status } =
    await Notifications.requestPermissionsAsync();

  if (status !== "granted") {

    alert(
      "Notification permission denied"
    );

    return false;
  }

  return true;
}

export async function scheduleReminderNotification(
  title: string,
  body: string,
  triggerDate: Date
) {

  await Notifications.scheduleNotificationAsync({

    content: {
      title,
      body,
      sound: true,
    },

    trigger: triggerDate,
  });
}