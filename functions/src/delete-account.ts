import { getAuth } from "firebase-admin/auth"
import { onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { db } from "./lib/db"

const deleteAccountSchema = v.object({
  confirmation: v.pipe(
    v.string(),
    v.trim(),
    v.toUpperCase(),
    v.picklist(["DELETE", "LÖSCHEN"]),
  ),
})

export const deleteAccount = onCall(async (request) => {
  requireAuth(request)
  validateBody(request, deleteAccountSchema)

  const uid = request.auth.uid
  const userRef = db.collection("users").doc(uid)
  const [
    userSnapshot,
    checkIns,
    ownFeedItems,
    ownedFeedItems,
    ownFriends,
    ownFriendRequests,
    ownSentRequests,
    notificationTokens,
  ] = await Promise.all([
    userRef.get(),
    db.collection("checkIns").where("ownerId", "==", uid).get(),
    userRef.collection("feedItems").get(),
    db.collectionGroup("feedItems").where("ownerId", "==", uid).get(),
    userRef.collection("friends").get(),
    userRef.collection("friendRequests").get(),
    userRef.collection("sentRequests").get(),
    userRef.collection("notificationTokens").get(),
  ])

  const feedCopies = await Promise.all(
    checkIns.docs.map((checkIn) =>
      db
        .collectionGroup("feedItems")
        .where("checkInId", "==", checkIn.id)
        .get(),
    ),
  )

  const writer = db.bulkWriter()
  const deletedPaths = new Set<string>()

  function deleteDocument(reference: FirebaseFirestore.DocumentReference) {
    if (deletedPaths.has(reference.path)) return
    deletedPaths.add(reference.path)
    writer.delete(reference)
  }

  checkIns.docs.forEach((checkIn) => deleteDocument(checkIn.ref))
  ownFeedItems.docs.forEach((feedItem) => deleteDocument(feedItem.ref))
  ownedFeedItems.docs.forEach((feedItem) => deleteDocument(feedItem.ref))
  feedCopies.forEach((copies) =>
    copies.docs.forEach((feedItem) => deleteDocument(feedItem.ref)),
  )

  ownFriends.docs.forEach((friend) => {
    deleteDocument(friend.ref)
    deleteDocument(
      db.collection("users").doc(friend.id).collection("friends").doc(uid),
    )
  })
  ownFriendRequests.docs.forEach((requestSnapshot) => {
    deleteDocument(requestSnapshot.ref)
    deleteDocument(
      db
        .collection("users")
        .doc(requestSnapshot.id)
        .collection("sentRequests")
        .doc(uid),
    )
  })
  ownSentRequests.docs.forEach((requestSnapshot) => {
    deleteDocument(requestSnapshot.ref)
    deleteDocument(
      db
        .collection("users")
        .doc(requestSnapshot.id)
        .collection("friendRequests")
        .doc(uid),
    )
  })
  notificationTokens.docs.forEach((token) => deleteDocument(token.ref))

  const friendCode = userSnapshot.data()?.friendCode
  if (typeof friendCode === "string" && friendCode) {
    deleteDocument(db.collection("friendCodes").doc(friendCode))
  }

  deleteDocument(userRef)
  await writer.close()
  await getAuth().deleteUser(uid)

  return { deleted: true }
})
