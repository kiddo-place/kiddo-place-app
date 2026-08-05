import { FieldValue } from "firebase-admin/firestore"
import { onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { feedItemFromCheckIn, recipientIdsFromCheckIn } from "./lib/check-in"
import { db } from "./lib/db"
import {
  childrenSchema,
  displayNameSchema,
  profileFromSnapshot,
} from "./lib/profile"

const updateProfileSchema = v.object({
  displayName: displayNameSchema,
  children: childrenSchema,
})

export const updateProfile = onCall(async (request) => {
  requireAuth(request)
  const body = validateBody(request, updateProfileSchema)
  const userRef = db.collection("users").doc(request.auth.uid)
  const userSnapshot = await userRef.get()
  profileFromSnapshot(userSnapshot)

  const friendSnapshot = await userRef.collection("friends").get()
  const activeCheckIns = await db
    .collection("checkIns")
    .where("ownerId", "==", request.auth.uid)
    .where("status", "==", "active")
    .get()
  const recipientIds = [
    request.auth.uid,
    ...friendSnapshot.docs.map((friend) => friend.id),
  ]
  const updatedFields = {
    displayName: body.displayName,
    children: body.children,
  }

  const writer = db.bulkWriter()
  writer.update(userRef, {
    ...updatedFields,
    updatedAt: FieldValue.serverTimestamp(),
  })

  friendSnapshot.docs.forEach((friend) => {
    writer.update(friend.ref, updatedFields)
  })

  activeCheckIns.docs.forEach((checkIn) => {
    writer.update(checkIn.ref, {
      ownerDisplayName: body.displayName,
      children: body.children,
    })

    const feedItem = feedItemFromCheckIn(checkIn.id, {
      ...checkIn.data(),
      ownerDisplayName: body.displayName,
      children: body.children,
    })
    recipientIdsFromCheckIn(checkIn.data() ?? {}, recipientIds).forEach(
      (recipientId) => {
        writer.set(
          db
            .collection("users")
            .doc(recipientId)
            .collection("feedItems")
            .doc(checkIn.id),
          feedItem,
        )
      },
    )
  })

  await writer.close()

  return { updated: true }
})
