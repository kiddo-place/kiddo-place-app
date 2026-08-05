import * as Notifications from "expo-notifications"
import { useEffect } from "react"
import { Platform } from "react-native"

import { notificationChannels } from "@/lib/notification-channels"
import type { FeedItem } from "@/lib/types"

const reminderType = "check-in-reminder"
const reminderIntervalSeconds = 2 * 60 * 60

let reminderSync = Promise.resolve()

export function useCheckInReminder(
  checkIn: FeedItem | undefined,
  ready: boolean,
) {
  const checkInId = ready ? checkIn?.checkInId : undefined
  const placeName = ready ? checkIn?.location.name : undefined

  useEffect(() => {
    if (Platform.OS === "web" || !ready) return

    void syncCheckInReminder(checkInId, placeName).catch((error) => {
      if (__DEV__) console.warn("Check-in reminder setup failed", error)
    })

    return () => {
      void syncCheckInReminder().catch(() => undefined)
    }
  }, [checkInId, placeName, ready])
}

function syncCheckInReminder(checkInId?: string, placeName?: string) {
  reminderSync = reminderSync
    .catch(() => undefined)
    .then(async () => {
      const scheduledNotifications =
        await Notifications.getAllScheduledNotificationsAsync()
      const reminders = scheduledNotifications.filter(
        (notification) => notification.content.data?.type === reminderType,
      )

      await Promise.all(
        reminders.map((notification) =>
          Notifications.cancelScheduledNotificationAsync(
            notification.identifier,
          ),
        ),
      )

      if (!checkInId || !placeName) return

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Still checked in?",
          body: `You're still checked in at ${placeName}. Check out when you're gone.`,
          sound: "default",
          data: {
            type: reminderType,
            checkInId,
            channelId: notificationChannels.checkInReminders.id,
          },
        },
        trigger:
          Platform.OS === "android"
            ? {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                channelId: notificationChannels.checkInReminders.id,
                seconds: reminderIntervalSeconds,
                repeats: true,
              }
            : {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: reminderIntervalSeconds,
                repeats: true,
              },
      })
    })

  return reminderSync
}
