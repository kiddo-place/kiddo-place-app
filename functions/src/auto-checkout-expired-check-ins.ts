import { FieldValue, Timestamp } from "firebase-admin/firestore"
import { logger } from "firebase-functions"
import { onSchedule } from "firebase-functions/v2/scheduler"

import { db } from "./lib/db"

const autoCheckoutAfterMs = 12 * 60 * 60 * 1000 // 12 hours

export const autoCheckoutExpiredCheckIns = onSchedule(
  "every 15 minutes",
  async () => {
    const cutoff = Timestamp.fromMillis(Date.now() - autoCheckoutAfterMs)
    const expiredCheckIns = await db
      .collection("checkIns")
      .where("status", "==", "active")
      .where("checkedInAt", "<=", cutoff)
      .limit(100)
      .get()

    const results = await Promise.all(
      expiredCheckIns.docs.map((checkIn) => autoCheckoutCheckIn(checkIn.id)),
    )
    const checkedOutCount = results.filter(Boolean).length

    if (checkedOutCount > 0) {
      logger.info("Automatically checked out expired check-ins", {
        checkedOutCount,
      })
    }
  },
)

async function autoCheckoutCheckIn(checkInId: string) {
  const checkInRef = db.collection("checkIns").doc(checkInId)

  return db.runTransaction(async (transaction) => {
    const checkInSnapshot = await transaction.get(checkInRef)
    if (!checkInSnapshot.exists || checkInSnapshot.get("status") !== "active") {
      return false
    }

    const ownerId = checkInSnapshot.get("ownerId")
    if (typeof ownerId !== "string" || ownerId.length === 0) {
      return false
    }

    const [userSnapshot, feedItems] = await Promise.all([
      transaction.get(db.collection("users").doc(ownerId)),
      transaction.get(
        db.collectionGroup("feedItems").where("checkInId", "==", checkInId),
      ),
    ])
    const checkedOutAt = FieldValue.serverTimestamp()

    transaction.update(checkInRef, {
      status: "checkedOut",
      checkedOutAt,
    })
    if (
      userSnapshot.exists &&
      userSnapshot.get("activeCheckInId") === checkInId
    ) {
      transaction.update(userSnapshot.ref, {
        activeCheckInId: FieldValue.delete(),
      })
    }
    feedItems.docs.forEach((feedItem) => {
      transaction.update(feedItem.ref, {
        status: "checkedOut",
        checkedOutAt,
      })
    })

    return true
  })
}
