import { FieldValue } from "firebase-admin/firestore"
import { onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { recipientIdsFromCheckIn } from "./lib/check-in"
import { db } from "./lib/db"
import { writeCheckInFeedCopies } from "./lib/feed"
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
  const currentProfile = profileFromSnapshot(userSnapshot)

  const [friendSnapshot, incomingRequests, outgoingRequests] =
    await Promise.all([
      userRef.collection("friends").get(),
      userRef.collection("friendRequests").get(),
      userRef.collection("sentRequests").get(),
    ])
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

  if (currentProfile.friendCode) {
    writer.set(
      db.collection("friendCodes").doc(currentProfile.friendCode),
      { ownerDisplayName: body.displayName },
      { merge: true },
    )
  }

  friendSnapshot.docs.forEach((friend) => {
    writer.set(
      db
        .collection("users")
        .doc(friend.id)
        .collection("friends")
        .doc(request.auth.uid),
      { uid: request.auth.uid, ...updatedFields },
      { merge: true },
    )
  })

  incomingRequests.docs.forEach((friendRequest) => {
    writer.set(
      friendRequest.ref,
      { recipientDisplayName: body.displayName },
      { merge: true },
    )
    writer.set(
      db
        .collection("users")
        .doc(friendRequest.id)
        .collection("sentRequests")
        .doc(request.auth.uid),
      { recipientDisplayName: body.displayName },
      { merge: true },
    )
  })

  outgoingRequests.docs.forEach((sentRequest) => {
    writer.set(
      db
        .collection("users")
        .doc(sentRequest.id)
        .collection("friendRequests")
        .doc(request.auth.uid),
      {
        requesterDisplayName: body.displayName,
        requesterChildren: body.children,
      },
      { merge: true },
    )
  })

  await writer.close()

  const activeCheckIns = await db
    .collection("checkIns")
    .where("ownerId", "==", request.auth.uid)
    .where("status", "==", "active")
    .get()
  const checkInWriter = db.bulkWriter()
  activeCheckIns.docs.forEach((checkIn) => {
    checkInWriter.update(checkIn.ref, {
      ownerDisplayName: body.displayName,
    })
  })
  await checkInWriter.close()

  await Promise.all(
    activeCheckIns.docs.map((checkIn) =>
      writeCheckInFeedCopies(
        checkIn.ref,
        recipientIdsFromCheckIn(checkIn.data() ?? {}, recipientIds),
      ),
    ),
  )

  return { updated: true }
})
