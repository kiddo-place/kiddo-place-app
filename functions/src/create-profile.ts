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
import {
  childrenSchema,
  displayNameSchema,
  localeSchema,
  profileFromSnapshot,
  type Profile,
} from "./lib/profile"

const DEMO_INVITE_OWNER_ID = "demo-invite"

const createProfileSchema = v.object({
  inviteCode: v.pipe(v.string(), v.trim(), v.toUpperCase(), v.minLength(1)),
  displayName: displayNameSchema,
  children: childrenSchema,
  locale: localeSchema,
})

export const createProfile = onCall(async (request) => {
  requireAuth(request)
  const body = validateBody(request, createProfileSchema)

  const userRef = db.collection("users").doc(request.auth.uid)
  const inviteRef = db.collection("friendCodes").doc(body.inviteCode)
  const friendCode = randomFriendCode()
  const friendCodeRef = db.collection("friendCodes").doc(friendCode)

  const requestDetails = await db.runTransaction(async (transaction) => {
    const [userSnapshot, inviteSnapshot, newCodeSnapshot] = await Promise.all([
      transaction.get(userRef),
      transaction.get(inviteRef),
      transaction.get(friendCodeRef),
    ])

    if (userSnapshot.exists) {
      throw new HttpsError("already-exists", "Your profile already exists.")
    }
    if (!inviteSnapshot.exists) {
      throw new HttpsError(
        "not-found",
        `The invite code "${body.inviteCode}" was not found.`,
      )
    }
    if (newCodeSnapshot.exists) {
      throw new HttpsError("aborted", "Please try again.")
    }

    const inviterId = String(inviteSnapshot.get("ownerId") ?? "")
    if (!inviterId || inviterId === request.auth.uid) {
      throw new HttpsError(
        "failed-precondition",
        "That friend code is invalid.",
      )
    }

    const isDemoInvite = inviterId === DEMO_INVITE_OWNER_ID
    const inviterRef = db.collection("users").doc(inviterId)
    const inviterSnapshot = isDemoInvite
      ? null
      : await transaction.get(inviterRef)
    if (!isDemoInvite && !inviterSnapshot?.exists) {
      throw new HttpsError("failed-precondition", "That friend is unavailable.")
    }

    const newProfile: Profile = {
      displayName: body.displayName,
      children: body.children,
      friendCode,
      inviteCode: body.inviteCode,
      locale: body.locale,
    }
    transaction.set(userRef, {
      ...newProfile,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    })
    transaction.set(friendCodeRef, {
      ownerId: request.auth.uid,
      ownerDisplayName: newProfile.displayName,
      createdAt: FieldValue.serverTimestamp(),
    })
    if (inviterSnapshot?.exists) {
      const inviterProfile = profileFromSnapshot(inviterSnapshot)
      transaction.set(
        inviterRef.collection("friendRequests").doc(request.auth.uid),
        {
          requesterId: request.auth.uid,
          requesterDisplayName: newProfile.displayName,
          requesterChildren: newProfile.children,
          recipientId: inviterId,
          recipientDisplayName: inviterProfile.displayName,
          createdAt: FieldValue.serverTimestamp(),
        },
      )
      transaction.set(userRef.collection("sentRequests").doc(inviterId), {
        recipientId: inviterId,
        recipientDisplayName: inviterProfile.displayName,
        createdAt: FieldValue.serverTimestamp(),
      })
    }

    return inviterSnapshot?.exists
      ? {
          recipientId: inviterId,
          requesterDisplayName: newProfile.displayName,
        }
      : null
  })

  if (requestDetails) {
    await sendNotificationToUser(requestDetails.recipientId, {
      key: "friendRequest",
      values: { requesterName: requestDetails.requesterDisplayName },
      channelId: notificationChannelIds.friendRequests,
      data: {
        type: "friend-request",
        requesterId: request.auth.uid,
      },
    })
  }

  return { friendCode }
})

function randomFriendCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  return Array.from(
    { length: 6 },
    () => alphabet[Math.floor(Math.random() * alphabet.length)],
  ).join("")
}
