import {
  getMessaging,
  getToken,
  onMessage,
  onTokenRefresh,
  registerDeviceForRemoteMessages,
} from "@react-native-firebase/messaging"
import * as Notifications from "expo-notifications"
import { useEffect } from "react"
import { Platform } from "react-native"

import { registerDeviceToken } from "@/lib/data"
import { notificationChannels } from "@/lib/notification-channels"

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

export function usePushNotifications(uid?: string) {
  useEffect(() => {
    if (!uid || Platform.OS === "web") return

    let stopped = false
    let unsubscribeTokenRefresh: (() => void) | undefined
    let unsubscribeMessage: (() => void) | undefined
    const platform = Platform.OS === "ios" ? "ios" : "android"

    async function setup() {
      const firebaseMessaging = getMessaging()
      if (Platform.OS === "android") {
        await Promise.all(
          channelConfigs.map((channel) =>
            Notifications.setNotificationChannelAsync(channel.id, {
              name: channel.name,
              importance: channel.importance,
              sound: "default",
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

      await registerDeviceForRemoteMessages(firebaseMessaging)
      const currentToken = await getToken(firebaseMessaging)
      if (stopped) return

      await registerDeviceToken({
        token: currentToken,
        platform,
      })

      unsubscribeTokenRefresh = onTokenRefresh(
        firebaseMessaging,
        (nextToken) => {
          void registerDeviceToken({
            token: nextToken,
            platform,
          })
        },
      )

      unsubscribeMessage = onMessage(firebaseMessaging, async (message) => {
        const title =
          message.notification?.title ??
          (typeof message.data?.title === "string"
            ? message.data.title
            : undefined)
        const body =
          message.notification?.body ??
          (typeof message.data?.body === "string"
            ? message.data.body
            : undefined)
        if (!title && !body) return

        const channelId =
          typeof message.data?.channelId === "string"
            ? message.data.channelId
            : undefined

        await Notifications.scheduleNotificationAsync({
          content: {
            title: title ?? "kiddo.place",
            body: body ?? "",
            data: message.data,
          },
          trigger:
            Platform.OS === "android" && channelId ? { channelId } : null,
        })
      })
    }

    void setup().catch((error) => {
      if (__DEV__) console.warn("Push notification setup failed", error)
    })

    return () => {
      stopped = true
      unsubscribeTokenRefresh?.()
      unsubscribeMessage?.()
    }
  }, [uid])
}
