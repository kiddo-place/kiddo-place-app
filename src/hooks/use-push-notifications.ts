import { getId, getInstallations } from "@react-native-firebase/installations"
import * as Notifications from "expo-notifications"
import { useEffect } from "react"
import { Platform } from "react-native"

import { registerPushRegistration } from "@/data/push"
import { useSession } from "@/data/session"
import { notificationChannels } from "@/lib/notification-channels"

import FcmRegistration from "../../modules/fcm-registration/src/FcmRegistrationModule"

const channelConfigs = [
  {
    ...notificationChannels.friendRequests,
    importance: Notifications.AndroidImportance.HIGH,
  },
  {
    ...notificationChannels.friendCheckIns,
    importance: Notifications.AndroidImportance.HIGH,
  },
  {
    ...notificationChannels.checkInReminders,
    importance: Notifications.AndroidImportance.DEFAULT,
  },
]

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  })
}

export function usePushNotifications() {
  const sessionQuery = useSession()

  const isOnboarded = !!sessionQuery.data?.user?.profile

  useEffect(() => {
    if (!isOnboarded) return

    let stopped = false
    const platform = Platform.OS === "ios" ? "ios" : "android"

    async function setup() {
      if (Platform.OS === "android") {
        await Promise.all(
          channelConfigs.map((channel) =>
            Notifications.setNotificationChannelAsync(channel.id, {
              name: channel.name,
              importance: channel.importance,
            }),
          ),
        )
      }

      const permission = await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: true,
          allowSound: true,
        },
      })
      const enabled =
        permission.granted ||
        permission.ios?.status ===
          Notifications.IosAuthorizationStatus.PROVISIONAL
      if (!enabled || stopped) return

      // Initialize Android's FCM registration before uploading the FID.
      if (Platform.OS === "android") {
        await FcmRegistration.registerAsync()
        if (stopped) return
      } else if (Platform.OS === "ios") {
        await Notifications.getDevicePushTokenAsync?.()
        if (stopped) return
      }

      const installationId = await getId(getInstallations())
      if (stopped) return

      await registerPushRegistration({ installationId, platform })
    }

    void setup().catch((error) => {
      if (__DEV__) console.warn("Push notification setup failed", error)
    })

    return () => {
      stopped = true
    }
  }, [isOnboarded])
}
