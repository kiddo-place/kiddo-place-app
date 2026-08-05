import { FieldValue } from "firebase-admin/firestore"
import { HttpsError, onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { db } from "./lib/db"
import {
  notificationChannelIds,
  sendNotificationToUser,
} from "./lib/notifications"
import { profileFromSnapshot } from "./lib/profile"

const sendFriendRequestSchema = v.object({
  code: v.pipe(v.string(), v.trim(), v.toUpperCase(), v.minLength(1)),
})

export const sendFriendRequest = onCall(async (request) => {
  requireAuth(request)
  const { code } = validateBody(request, sendFriendRequestSchema)
  const senderRef = db.collection("users").doc(request.auth.uid)
  const codeRef = db.collection("friendCodes").doc(code)

  const requestDetails = await db.runTransaction(async (transaction) => {
    const codeSnapshot = await transaction.get(codeRef)
    if (!codeSnapshot.exists) {
      throw new HttpsError("not-found", "That friend code was not found.")
    }

    const recipientId = String(codeSnapshot.get("ownerId") ?? "")
    if (!recipientId || recipientId === request.auth.uid) {
      throw new HttpsError("invalid-argument", "You cannot add yourself.")
    }

    const recipientRef = db.collection("users").doc(recipientId)
    const [senderSnapshot, recipientSnapshot, ...relationshipSnapshots] =
      await Promise.all([
        transaction.get(senderRef),
        transaction.get(recipientRef),
        transaction.get(senderRef.collection("friends").doc(recipientId)),
        transaction.get(
          recipientRef.collection("friends").doc(request.auth.uid),
        ),
        transaction.get(
          recipientRef.collection("friendRequests").doc(request.auth.uid),
        ),
        transaction.get(
          senderRef.collection("friendRequests").doc(recipientId),
        ),
        transaction.get(senderRef.collection("sentRequests").doc(recipientId)),
        transaction.get(
          recipientRef.collection("sentRequests").doc(request.auth.uid),
        ),
      ])

    if (!senderSnapshot.exists || !recipientSnapshot.exists) {
      throw new HttpsError(
        "failed-precondition",
        "Both profiles must be onboarded first.",
      )
    }
    if (relationshipSnapshots.some((snapshot) => snapshot.exists)) {
      throw new HttpsError(
        "already-exists",
        "You are already friends or have a pending request.",
      )
    }

    const sender = profileFromSnapshot(senderSnapshot)
    const recipient = profileFromSnapshot(recipientSnapshot)
    transaction.set(
      recipientRef.collection("friendRequests").doc(request.auth.uid),
      {
        requesterId: request.auth.uid,
        requesterDisplayName: sender.displayName,
        requesterChildren: sender.children,
        recipientId,
        recipientDisplayName: recipient.displayName,
        createdAt: FieldValue.serverTimestamp(),
      },
    )
    transaction.set(senderRef.collection("sentRequests").doc(recipientId), {
      recipientId,
      recipientDisplayName: recipient.displayName,
      createdAt: FieldValue.serverTimestamp(),
    })

    return {
      recipientId,
      requesterDisplayName: sender.displayName,
    }
  })

  await sendNotificationToUser(requestDetails.recipientId, {
    title: "New friend request",
    body: `${requestDetails.requesterDisplayName} wants to be your friend.`,
    channelId: notificationChannelIds.friendRequests,
    data: {
      type: "friend-request",
      requesterId: request.auth.uid,
    },
  })

  return { recipientId: requestDetails.recipientId }
})
