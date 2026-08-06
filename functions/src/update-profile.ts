import { FieldValue } from "firebase-admin/firestore"
import { onCall } from "firebase-functions/v2/https"
import * as v from "valibot"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import { db } from "./lib/db"
import { updateExistingFeedCopies } from "./lib/feed"
import {
  childrenSchema,
  displayNameSchema,
  localeSchema,
  profileFromSnapshot,
} from "./lib/profile"

const updateProfileSchema = v.object({
  displayName: displayNameSchema,
  children: childrenSchema,
  locale: localeSchema,
})

export const updateProfile = onCall(async (request) => {
  requireAuth(request)
  const body = validateBody(request, updateProfileSchema)
  const userRef = db.collection("users").doc(request.auth.uid)
  const profileFields = {
    displayName: body.displayName,
    children: body.children,
  }
  const updatedFields = { ...profileFields, locale: body.locale }

  const activeCheckInIds = await db.runTransaction(async (transaction) => {
    const [
      userSnapshot,
      friends,
      incomingRequests,
      outgoingRequests,
      activeCheckIns,
    ] = await Promise.all([
      transaction.get(userRef),
      transaction.get(userRef.collection("friends")),
      transaction.get(userRef.collection("friendRequests")),
      transaction.get(userRef.collection("sentRequests")),
      transaction.get(
        db
          .collection("checkIns")
          .where("ownerId", "==", request.auth.uid)
          .where("status", "==", "active"),
      ),
    ])
    const currentProfile = profileFromSnapshot(userSnapshot)

    const reciprocalFriendRefs = friends.docs.map((friend) =>
      db
        .collection("users")
        .doc(friend.id)
        .collection("friends")
        .doc(request.auth.uid),
    )
    const sentRequestRefs = incomingRequests.docs.map((friendRequest) =>
      db
        .collection("users")
        .doc(friendRequest.id)
        .collection("sentRequests")
        .doc(request.auth.uid),
    )
    const incomingRequestRefs = outgoingRequests.docs.map((sentRequest) =>
      db
        .collection("users")
        .doc(sentRequest.id)
        .collection("friendRequests")
        .doc(request.auth.uid),
    )
    const friendCodeRef = currentProfile.friendCode
      ? db.collection("friendCodes").doc(currentProfile.friendCode)
      : null
    const friendProfileRefs = friends.docs.map((friend) =>
      db.collection("users").doc(friend.id),
    )

    const [
      friendProfiles,
      reciprocalFriends,
      sentRequests,
      incomingRequestCopies,
      friendCode,
    ] = await Promise.all([
      Promise.all(
        friendProfileRefs.map((friendProfileRef) =>
          transaction.get(friendProfileRef),
        ),
      ),
      Promise.all(
        reciprocalFriendRefs.map((friendRef) => transaction.get(friendRef)),
      ),
      Promise.all(
        sentRequestRefs.map((sentRequestRef) =>
          transaction.get(sentRequestRef),
        ),
      ),
      Promise.all(
        incomingRequestRefs.map((requestRef) => transaction.get(requestRef)),
      ),
      friendCodeRef ? transaction.get(friendCodeRef) : Promise.resolve(null),
    ])

    transaction.update(userRef, {
      ...updatedFields,
      updatedAt: FieldValue.serverTimestamp(),
    })

    if (friendCode?.exists && friendCodeRef) {
      transaction.update(friendCodeRef, { ownerDisplayName: body.displayName })
    }

    friends.docs.forEach((friend, index) => {
      if (friendProfiles[index].exists) {
        const friendProfile = profileFromSnapshot(friendProfiles[index])
        transaction.update(friend.ref, {
          uid: friend.id,
          displayName: friendProfile.displayName,
          children: friendProfile.children,
        })
      }
      if (reciprocalFriends[index].exists) {
        transaction.update(reciprocalFriendRefs[index], profileFields)
      } else {
        transaction.set(
          reciprocalFriendRefs[index],
          { uid: request.auth.uid, ...profileFields },
          { merge: true },
        )
      }
    })

    incomingRequests.docs.forEach((friendRequest, index) => {
      transaction.update(friendRequest.ref, {
        recipientDisplayName: body.displayName,
      })
      if (sentRequests[index].exists) {
        transaction.update(sentRequestRefs[index], {
          recipientDisplayName: body.displayName,
        })
      }
    })

    outgoingRequests.docs.forEach((_sentRequest, index) => {
      if (incomingRequestCopies[index].exists) {
        transaction.update(incomingRequestRefs[index], {
          requesterDisplayName: body.displayName,
          requesterChildren: body.children,
        })
      }
    })

    activeCheckIns.docs.forEach((checkIn) => {
      transaction.update(checkIn.ref, {
        ownerDisplayName: body.displayName,
      })
    })

    return activeCheckIns.docs.map((checkIn) => checkIn.id)
  })

  await Promise.all(
    activeCheckInIds.map((checkInId) =>
      updateExistingFeedCopies(checkInId, {
        ownerDisplayName: body.displayName,
      }),
    ),
  )

  return { updated: true }
})
