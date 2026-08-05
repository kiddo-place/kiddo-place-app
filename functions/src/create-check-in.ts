import { FieldValue } from "firebase-admin/firestore"
import { HttpsError, onCall } from "firebase-functions/v2/https"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { checkInSchema, selectedChildren } from "./lib/check-in"
import { db } from "./lib/db"
import { profileFromSnapshot } from "./lib/profile"

export const createCheckIn = onCall(async (request) => {
  requireAuth(request)
  const body = validateBody(request, checkInSchema)
  const userRef = db.collection("users").doc(request.auth.uid)
  const userSnapshot = await userRef.get()
  const profile = profileFromSnapshot(userSnapshot)
  const children = selectedChildren(body.children, profile)
  const note = body.note?.trim().slice(0, 240) ?? ""

  const activeCheckIn = await db
    .collection("checkIns")
    .where("ownerId", "==", request.auth.uid)
    .where("status", "==", "active")
    .limit(1)
    .get()
  if (!activeCheckIn.empty) {
    throw new HttpsError(
      "already-exists",
      "Check out of your current check-in first.",
    )
  }

  const friendDocs = await userRef.collection("friends").get()
  const recipientIds = [
    request.auth.uid,
    ...friendDocs.docs.map((friend) => friend.id),
  ]
  const checkInRef = db.collection("checkIns").doc()
  const checkIn = {
    ownerId: request.auth.uid,
    ownerDisplayName: profile.displayName,
    children,
    location: body.location,
    note,
    status: "active",
    checkedInAt: FieldValue.serverTimestamp(),
    checkedOutAt: null,
  }
  const writer = db.bulkWriter()

  writer.set(checkInRef, checkIn)
  recipientIds.forEach((recipientId) => {
    writer.set(
      db
        .collection("users")
        .doc(recipientId)
        .collection("feedItems")
        .doc(checkInRef.id),
      { ...checkIn, checkInId: checkInRef.id },
    )
  })

  await writer.close()
  return { checkInId: checkInRef.id }
})
