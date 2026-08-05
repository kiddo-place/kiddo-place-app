import { createHash } from "node:crypto"

import { getMessaging } from "firebase-admin/messaging"
import { logger } from "firebase-functions"

import { db } from "./db"

export const notificationChannelIds = {
  friendRequests: "friend-requests",
  friendCheckIns: "friend-check-ins",
  checkInReminders: "check-in-reminders",
} as const

export type PushNotification = {
  title: string
  body: string
  channelId: string
  data?: Record<string, string>
}

export function notificationTokenId(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export function formatChildren(children: string[]) {
  if (children.length === 0) return "no children"
  if (children.length === 1) return children[0]
  if (children.length === 2) return `${children[0]} and ${children[1]}`

  const lastChild = children[children.length - 1]
  return `${children.slice(0, -1).join(", ")}, and ${lastChild}`
}

export async function sendNotificationToUser(
  userId: string,
  notification: PushNotification,
) {
  try {
    const tokenSnapshot = await db
      .collection("users")
      .doc(userId)
      .collection("notificationTokens")
      .get()
    const tokenDocs = tokenSnapshot.docs.filter(
      (document) => typeof document.get("token") === "string",
    )
    const tokens = tokenDocs.map((document) => String(document.get("token")))

    if (tokens.length === 0) return

    const response = await getMessaging().sendEachForMulticast({
      tokens,
      notification: {
        title: notification.title,
        body: notification.body,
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
