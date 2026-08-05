import { FieldValue } from "firebase-admin/firestore"
import { HttpsError, onCall } from "firebase-functions/v2/https"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import {
  checkInSchema,
  feedItemFromCheckIn,
  recipientIdsFromCheckIn,
  selectedChildren,
} from "./lib/check-in"
import { db } from "./lib/db"
import { profileFromSnapshot } from "./lib/profile"

export const createCheckIn = onCall(async (request) => {
  requireAuth(request)
  const body = validateBody(request, checkInSchema)
  const userRef = db.collection("users").doc(request.auth.uid)
  const note = body.note?.trim().slice(0, 240) ?? ""

  const friendDocs = await userRef.collection("friends").get()
  const recipientIds = [
    request.auth.uid,
    ...friendDocs.docs.map((friend) => friend.id),
  ]
  const checkInRef = db.collection("checkIns").doc()

  const reservation = await db.runTransaction(async (transaction) => {
    const [currentUserSnapshot, activeCheckIn] = await Promise.all([
      transaction.get(userRef),
      transaction.get(
        db
          .collection("checkIns")
          .where("ownerId", "==", request.auth.uid)
          .where("status", "==", "active")
          .limit(1),
      ),
    ])

    const existingCheckInId = currentUserSnapshot.get("activeCheckInId")
    if (typeof existingCheckInId === "string" && existingCheckInId) {
      const existingCheckInSnapshot = await transaction.get(
        db.collection("checkIns").doc(existingCheckInId),
      )
      const existingCheckIn = existingCheckInSnapshot.data()
      if (
        existingCheckInSnapshot.exists &&
        existingCheckIn?.status === "active"
      ) {
        // Replaying a failed request repairs any feed copies that were missed.
        return {
          checkInId: existingCheckInId,
          checkIn: existingCheckIn,
        }
      }
    }

    if (!activeCheckIn.empty) {
      throw new HttpsError(
        "already-exists",
        "Check out of your current check-in first.",
      )
    }

    const profile = profileFromSnapshot(currentUserSnapshot)
    const checkIn = {
      ownerId: request.auth.uid,
      ownerDisplayName: profile.displayName,
      children: selectedChildren(body.children, profile),
      location: body.location,
      note,
      status: "active",
      checkedInAt: FieldValue.serverTimestamp(),
      checkedOutAt: null,
      recipientIds,
    }
    transaction.update(userRef, { activeCheckInId: checkInRef.id })
    transaction.create(checkInRef, checkIn)

    return { checkInId: checkInRef.id, checkIn }
  })

  const feedRecipientIds = recipientIdsFromCheckIn(
    reservation.checkIn,
    recipientIds,
  )
  const writer = db.bulkWriter()
  feedRecipientIds.forEach((recipientId) => {
    writer.set(
      db
        .collection("users")
        .doc(recipientId)
        .collection("feedItems")
        .doc(reservation.checkInId),
      feedItemFromCheckIn(reservation.checkInId, reservation.checkIn),
    )
  })

  await writer.close()
  return { checkInId: reservation.checkInId }
})
