import { FieldValue } from "firebase-admin/firestore"
import { HttpsError, onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { feedItemFromCheckIn, recipientIdsFromCheckIn } from "./lib/check-in"
import { db } from "./lib/db"

const checkoutSchema = v.object({
  checkInId: v.pipe(v.string(), v.minLength(1)),
})

export const checkout = onCall(async (request) => {
  requireAuth(request)
  const { checkInId } = validateBody(request, checkoutSchema)

  const checkInRef = db.collection("checkIns").doc(checkInId)
  const checkoutResult = await db.runTransaction(async (transaction) => {
    const [checkInSnapshot, userSnapshot] = await Promise.all([
      transaction.get(checkInRef),
      transaction.get(db.collection("users").doc(request.auth.uid)),
    ])
    if (
      !checkInSnapshot.exists ||
      checkInSnapshot.get("ownerId") !== request.auth.uid
    ) {
      throw new HttpsError(
        "permission-denied",
        "You can only check out your own check-in.",
      )
    }

    const checkIn = checkInSnapshot.data() ?? {}
    const existingCheckedOutAt = checkInSnapshot.get("checkedOutAt")
    const checkedOutAt = existingCheckedOutAt ?? FieldValue.serverTimestamp()
    if (checkInSnapshot.get("status") !== "active") {
      if (userSnapshot.get("activeCheckInId") === checkInId) {
        transaction.update(userSnapshot.ref, {
          activeCheckInId: FieldValue.delete(),
        })
      }
      if (existingCheckedOutAt == null) {
        transaction.update(checkInRef, { checkedOutAt })
      }
      return { checkIn, checkedOutAt }
    }

    transaction.update(checkInRef, { status: "checkedOut", checkedOutAt })
    if (userSnapshot.get("activeCheckInId") === checkInId) {
      transaction.update(userSnapshot.ref, {
        activeCheckInId: FieldValue.delete(),
      })
    }

    return { checkIn, checkedOutAt }
  })

  const friendDocs = await db
    .collection("users")
    .doc(request.auth.uid)
    .collection("friends")
    .get()
  const fallbackRecipientIds = [
    request.auth.uid,
    ...friendDocs.docs.map((friend) => friend.id),
  ]
  const recipientIds = recipientIdsFromCheckIn(
    checkoutResult.checkIn,
    fallbackRecipientIds,
  )
  const feedItem = feedItemFromCheckIn(checkInId, {
    ...checkoutResult.checkIn,
    status: "checkedOut",
    checkedOutAt: checkoutResult.checkedOutAt,
  })
  const writer = db.bulkWriter()

  recipientIds.forEach((recipientId) => {
    writer.set(
      db
        .collection("users")
        .doc(recipientId)
        .collection("feedItems")
        .doc(checkInId),
      feedItem,
    )
  })

  await writer.close()
  return { checkedOut: true }
})
