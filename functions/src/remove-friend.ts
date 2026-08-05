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

  writer.delete(
    db
      .collection("users")
      .doc(request.auth.uid)
      .collection("friends")
      .doc(friendId),
  )
  writer.delete(
    db
      .collection("users")
      .doc(friendId)
      .collection("friends")
      .doc(request.auth.uid),
  )
  oldFeed.docs.forEach((snapshot) => writer.delete(snapshot.ref))
  friendFeed.docs.forEach((snapshot) => writer.delete(snapshot.ref))

  await writer.close()
  return { removed: true }
})
