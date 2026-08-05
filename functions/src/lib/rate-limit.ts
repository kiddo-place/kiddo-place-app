import { FieldValue, Timestamp } from "firebase-admin/firestore"
import { HttpsError } from "firebase-functions/v2/https"

import { db } from "./db"

const PLACES_REQUEST_LIMIT = 200
const PLACES_WINDOW_MS = 2 * 60 * 60 * 1000

export async function consumePlacesRequest(uid: string) {
  const rateLimitRef = db
    .collection("users")
    .doc(uid)
    .collection("rateLimits")
    .doc("places")
  const now = Timestamp.now()

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(rateLimitRef)
    const windowStartedAt = snapshot.get("windowStartedAt")
    const windowExpired =
      !(windowStartedAt instanceof Timestamp) ||
      now.toMillis() - windowStartedAt.toMillis() >= PLACES_WINDOW_MS

    if (windowExpired) {
      transaction.set(rateLimitRef, {
        count: 1,
        windowStartedAt: now,
        updatedAt: FieldValue.serverTimestamp(),
      })
      return
    }

    const count = Number(snapshot.get("count"))
    if (!Number.isInteger(count) || count >= PLACES_REQUEST_LIMIT) {
      throw new HttpsError(
        "resource-exhausted",
        "Places search limit reached. Try again later.",
      )
    }

    transaction.update(rateLimitRef, {
      count: FieldValue.increment(1),
      updatedAt: FieldValue.serverTimestamp(),
    })
  })
}
