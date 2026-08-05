import { FieldValue } from "firebase-admin/firestore"
import { HttpsError, onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { db } from "./lib/db"
import { profileFromSnapshot } from "./lib/profile"

const sendFriendRequestSchema = v.object({
  code: v.pipe(v.string(), v.trim(), v.toUpperCase(), v.minLength(1)),
})

export const sendFriendRequest = onCall(async (request) => {
  requireAuth(request)
  const body = validateBody(request, sendFriendRequestSchema)
  const code = body.code

  const codeSnapshot = await db.collection("friendCodes").doc(code).get()
  if (!codeSnapshot.exists) {
    throw new HttpsError("not-found", "That friend code was not found.")
  }

  const targetId = String(codeSnapshot.get("ownerId") ?? "")
  if (!targetId || targetId === request.auth.uid) {
    throw new HttpsError("invalid-argument", "You cannot add yourself.")
  }

  const [senderSnapshot, targetSnapshot, friendSnapshot, requestSnapshot] =
    await Promise.all([
      db.collection("users").doc(request.auth.uid).get(),
      db.collection("users").doc(targetId).get(),
      db
        .collection("users")
        .doc(request.auth.uid)
        .collection("friends")
        .doc(targetId)
        .get(),
      db
        .collection("users")
        .doc(targetId)
        .collection("friendRequests")
        .doc(request.auth.uid)
        .get(),
    ])

  if (!senderSnapshot.exists || !targetSnapshot.exists) {
    throw new HttpsError(
      "failed-precondition",
      "Both profiles must be onboarded first.",
    )
  }
  if (friendSnapshot.exists || requestSnapshot.exists) {
    throw new HttpsError(
      "already-exists",
      "You are already friends or have a pending request.",
    )
  }

  const sender = profileFromSnapshot(senderSnapshot)
  const target = profileFromSnapshot(targetSnapshot)
  const batch = db.batch()
  batch.set(
    db
      .collection("users")
      .doc(targetId)
      .collection("friendRequests")
      .doc(request.auth.uid),
    {
      requesterId: request.auth.uid,
      requesterDisplayName: sender.displayName,
      requesterChildren: sender.children,
      recipientId: targetId,
      recipientDisplayName: target.displayName,
      createdAt: FieldValue.serverTimestamp(),
    },
  )
  batch.set(
    db
      .collection("users")
      .doc(request.auth.uid)
      .collection("sentRequests")
      .doc(targetId),
    {
      recipientId: targetId,
      recipientDisplayName: target.displayName,
      createdAt: FieldValue.serverTimestamp(),
    },
  )
  await batch.commit()

  return { recipientId: targetId }
})
