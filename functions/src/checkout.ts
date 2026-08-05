import { FieldValue } from "firebase-admin/firestore"
import { HttpsError, onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { db } from "./lib/db"

const checkoutSchema = v.object({
  checkInId: v.pipe(v.string(), v.minLength(1)),
})

export const checkout = onCall(async (request) => {
  requireAuth(request)
  const { checkInId } = validateBody(request, checkoutSchema)

  const checkInRef = db.collection("checkIns").doc(checkInId)
  const checkInSnapshot = await checkInRef.get()
  if (
    !checkInSnapshot.exists ||
    checkInSnapshot.get("ownerId") !== request.auth.uid
  ) {
    throw new HttpsError(
      "permission-denied",
      "You can only check out your own check-in.",
    )
  }
  if (checkInSnapshot.get("status") !== "active") {
    return { checkedOut: true }
  }

  const friendDocs = await db
    .collection("users")
    .doc(request.auth.uid)
    .collection("friends")
    .get()
  const recipientIds = [
    request.auth.uid,
    ...friendDocs.docs.map((friend) => friend.id),
  ]
  const checkedOutAt = FieldValue.serverTimestamp()
  const writer = db.bulkWriter()

  writer.set(
    checkInRef,
    { status: "checkedOut", checkedOutAt },
    { merge: true },
  )
  recipientIds.forEach((recipientId) => {
    writer.set(
      db
        .collection("users")
        .doc(recipientId)
        .collection("feedItems")
        .doc(checkInId),
      { status: "checkedOut", checkedOutAt },
      { merge: true },
    )
  })

  await writer.close()
  return { checkedOut: true }
})
