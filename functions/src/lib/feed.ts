import { feedItemFromCheckIn } from "./check-in"
import { db } from "./db"

export async function writeCheckInFeedCopies(
  checkInRef: FirebaseFirestore.DocumentReference,
  recipientIds: string[],
) {
  await Promise.all(
    [...new Set(recipientIds)].map(async (recipientId) => {
      await db.runTransaction(async (transaction) => {
        const checkInSnapshot = await transaction.get(checkInRef)
        const checkIn = checkInSnapshot.data()
        if (!checkInSnapshot.exists || !checkIn) return

        transaction.set(
          db
            .collection("users")
            .doc(recipientId)
            .collection("feedItems")
            .doc(checkInRef.id),
          feedItemFromCheckIn(checkInRef.id, checkIn),
        )
      })
    }),
  )
}
