import { createHash } from "node:crypto"

import { getMessaging } from "firebase-admin/messaging"
import { logger } from "firebase-functions"

import { db } from "./db"
import {
  getNotificationText,
  type NotificationKey,
  type NotificationValues,
} from "./notification-texts"

export const notificationChannelIds = {
  friendRequests: "friend-requests",
  friendCheckIns: "friend-check-ins",
  checkInReminders: "check-in-reminders",
} as const

export type PushNotification = {
  key: NotificationKey
  values: NotificationValues
  channelId: string
  data?: Record<string, string>
}

export function notificationTokenId(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export async function sendNotificationToUser(
  userId: string,
  notification: PushNotification,
) {
  try {
    const userRef = db.collection("users").doc(userId)
    const [profileSnapshot, tokenSnapshot] = await Promise.all([
      userRef.get(),
      userRef.collection("notificationTokens").get(),
    ])
    const tokenDocs = tokenSnapshot.docs.filter(
      (document) => typeof document.get("token") === "string",
    )
    const tokens = tokenDocs.map((document) => String(document.get("token")))

    if (tokens.length === 0) return

    const locale = profileSnapshot.get("locale") === "de" ? "de" : "en"
    const text = getNotificationText(
      locale,
      notification.key,
      notification.values,
    )

    const response = await getMessaging().sendEachForMulticast({
      tokens,
      notification: {
        title: text.title,
        body: text.body,
      },
      data: {
        ...notification.data,
        channelId: notification.channelId,
      },
      android: {
        priority: "high",
        notification: {
          channelId: notification.channelId,
          sound: "default",
        },
      },
      apns: {
        payload: {
          aps: {
            sound: "default",
          },
        },
      },
    })

    const staleTokenRefs = tokenDocs
      .filter((_, index) => isStaleTokenError(response.responses[index]?.error))
      .map((document) => document.ref)

    if (staleTokenRefs.length > 0) {
      const writer = db.bulkWriter()
      staleTokenRefs.forEach((ref) => writer.delete(ref))
      await writer.close()
    }
  } catch (error) {
    // Notifications must not make a successful friend or check-in mutation fail.
    logger.error("Could not send push notification", { userId, error })
  }
}

function isStaleTokenError(error: unknown) {
  if (!error || typeof error !== "object" || !("code" in error)) {
    return false
  }

  return (
    error.code === "messaging/invalid-registration-token" ||
    error.code === "messaging/registration-token-not-registered"
  )
}
