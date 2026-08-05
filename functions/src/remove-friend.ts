import { HttpsError, onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { db } from "./lib/db"

const removeFriendSchema = v.object({
  friendId: v.pipe(v.string(), v.minLength(1)),
})

export const removeFriend = onCall(async (request) => {
  requireAuth(request)
  const { friendId } = validateBody(request, removeFriendSchema)

  if (friendId === request.auth.uid) {
    throw new HttpsError("invalid-argument", "Invalid friend.")
  }

  const userRef = db.collection("users").doc(request.auth.uid)
  const friendRef = db.collection("users").doc(friendId)
  await db.runTransaction(async (transaction) => {
    const friendship = await transaction.get(
      userRef.collection("friends").doc(friendId),
    )
    if (!friendship.exists) {
      throw new HttpsError("not-found", "That friendship no longer exists.")
    }

    transaction.delete(userRef.collection("friends").doc(friendId))
    transaction.delete(friendRef.collection("friends").doc(request.auth.uid))
    transaction.delete(userRef.collection("friendRequests").doc(friendId))
    transaction.delete(userRef.collection("sentRequests").doc(friendId))
    transaction.delete(
      friendRef.collection("friendRequests").doc(request.auth.uid),
    )
    transaction.delete(
      friendRef.collection("sentRequests").doc(request.auth.uid),
    )
  })

  const [oldFeed, friendFeed] = await Promise.all([
    db
      .collection("users")
      .doc(request.auth.uid)
      .collection("feedItems")
      .where("ownerId", "==", friendId)
      .get(),
    db
      .collection("users")
      .doc(friendId)
      .collection("feedItems")
      .where("ownerId", "==", request.auth.uid)
      .get(),
  ])
  const writer = db.bulkWriter()

  oldFeed.docs.forEach((snapshot) => writer.delete(snapshot.ref))
  friendFeed.docs.forEach((snapshot) => writer.delete(snapshot.ref))

  await writer.close()
  return { removed: true }
})
