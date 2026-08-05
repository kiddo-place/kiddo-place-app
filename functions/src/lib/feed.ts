import { db } from "./db"

export async function updateExistingFeedCopies(
  checkInId: string,
  fields: FirebaseFirestore.UpdateData<FirebaseFirestore.DocumentData>,
) {
  await db.runTransaction(async (transaction) => {
    const feedItems = await transaction.get(
      db.collectionGroup("feedItems").where("checkInId", "==", checkInId),
    )

    feedItems.docs.forEach((feedItem) => {
      transaction.update(feedItem.ref, fields)
    })
  })
}
