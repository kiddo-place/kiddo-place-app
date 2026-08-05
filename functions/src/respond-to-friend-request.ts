import { HttpsError, onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { feedItemFromCheckIn } from "./lib/check-in"
import { db } from "./lib/db"
import { friendSnapshot, profileFromSnapshot } from "./lib/profile"

const respondToFriendRequestSchema = v.object({
  requesterId: v.pipe(v.string(), v.minLength(1)),
  action: v.picklist(["accept", "ignore"]),
})

export const respondToFriendRequest = onCall(async (request) => {
  requireAuth(request)
  const { requesterId, action } = validateBody(
    request,
    respondToFriendRequestSchema,
  )

  const recipientRef = db.collection("users").doc(request.auth.uid)
  const requesterRef = db.collection("users").doc(requesterId)
  const requestRef = recipientRef.collection("friendRequests").doc(requesterId)

  await db.runTransaction(async (transaction) => {
    const [requestSnapshot, requesterSnapshot, recipientSnapshot] =
      await Promise.all([
        transaction.get(requestRef),
        transaction.get(requesterRef),
        transaction.get(recipientRef),
      ])

    if (
      !requestSnapshot.exists ||
      !requesterSnapshot.exists ||
      !recipientSnapshot.exists
    ) {
      throw new HttpsError(
        "not-found",
        "That friend request is no longer available.",
      )
    }

    const activeCheckIns =
      action === "accept"
        ? await Promise.all([
            transaction.get(
              db
                .collection("checkIns")
                .where("ownerId", "==", requesterId)
                .where("status", "==", "active"),
            ),
            transaction.get(
              db
                .collection("checkIns")
                .where("ownerId", "==", request.auth.uid)
                .where("status", "==", "active"),
            ),
          ])
        : null

    transaction.delete(requestRef)
    transaction.delete(
      requesterRef.collection("sentRequests").doc(request.auth.uid),
    )
    transaction.delete(
      requesterRef.collection("friendRequests").doc(request.auth.uid),
    )
    transaction.delete(recipientRef.collection("sentRequests").doc(requesterId))

    if (action === "accept") {
      const requester = profileFromSnapshot(requesterSnapshot)
      const recipient = profileFromSnapshot(recipientSnapshot)
      transaction.set(
        recipientRef.collection("friends").doc(requesterId),
        friendSnapshot(requesterId, requester),
      )
      transaction.set(
        requesterRef.collection("friends").doc(request.auth.uid),
        friendSnapshot(request.auth.uid, recipient),
      )
      activeCheckIns?.[0].docs.forEach((checkIn) => {
        transaction.set(
          recipientRef.collection("feedItems").doc(checkIn.id),
          feedItemFromCheckIn(checkIn.id, checkIn.data()),
        )
      })
      activeCheckIns?.[1].docs.forEach((checkIn) => {
        transaction.set(
          requesterRef.collection("feedItems").doc(checkIn.id),
          feedItemFromCheckIn(checkIn.id, checkIn.data()),
        )
      })
    }
  })

  return { accepted: action === "accept" }
})
