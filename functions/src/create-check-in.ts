import { FieldValue } from "firebase-admin/firestore"
import { HttpsError, onCall } from "firebase-functions/v2/https"
import { geohashForLocation } from "geofire-common"

import { requireAuth } from "./lib/auth"
import { validateBody } from "./lib/body"
import {
  checkInSchema,
  feedItemFromCheckIn,
  selectedChildren,
} from "./lib/check-in"
import { db } from "./lib/db"
import {
  notificationChannelIds,
  sendNotificationToUser,
} from "./lib/notifications"
import { profileFromSnapshot } from "./lib/profile"

export const createCheckIn = onCall(async (request) => {
  requireAuth(request)
  const body = validateBody(request, checkInSchema)
  const userRef = db.collection("users").doc(request.auth.uid)
  const note = body.note?.trim().slice(0, 240) ?? ""

  const checkInRef = db.collection("checkIns").doc()
  const newPlaceRef = db.collection("places").doc()

  const checkInNotification = await db.runTransaction(async (transaction) => {
    const existingPlaceRef =
      body.location.kind === "existing"
        ? db.collection("places").doc(body.location.placeId)
        : null
    const [currentUserSnapshot, activeCheckIn, friendDocs] = await Promise.all([
      transaction.get(userRef),
      transaction.get(
        db
          .collection("checkIns")
          .where("ownerId", "==", request.auth.uid)
          .where("status", "==", "active")
          .limit(1),
      ),
      transaction.get(userRef.collection("friends")),
    ])
    const existingPlaceSnapshot = existingPlaceRef
      ? await transaction.get(existingPlaceRef)
      : null

    if (!activeCheckIn.empty) {
      throw new HttpsError(
        "already-exists",
        "Check out of your current check-in first.",
      )
    }

    const location =
      body.location.kind === "existing"
        ? locationFromPlaceSnapshot(
            existingPlaceSnapshot,
            body.location.placeId,
          )
        : {
            id: newPlaceRef.id,
            name: body.location.name,
            address: body.location.address,
            latitude: body.location.latitude,
            longitude: body.location.longitude,
          }

    if (body.location.kind === "new") {
      transaction.create(newPlaceRef, {
        name: body.location.name,
        address: body.location.address,
        attribution: "",
        latitude: body.location.latitude,
        longitude: body.location.longitude,
        geohash: geohashForLocation([
          body.location.latitude,
          body.location.longitude,
        ]),
        status: "published",
        source: "user",
        createdBy: request.auth.uid,
        createdAt: FieldValue.serverTimestamp(),
      })
    }

    const profile = profileFromSnapshot(currentUserSnapshot)

    const checkIn = {
      ownerId: request.auth.uid,
      ownerDisplayName: profile.displayName,
      children: selectedChildren(body.children, profile),
      location,
      note,
      status: "active",
      checkedInAt: FieldValue.serverTimestamp(),
      checkedOutAt: null,
    }

    transaction.update(userRef, { activeCheckInId: checkInRef.id })
    transaction.create(checkInRef, checkIn)

    const recipientIds = [
      request.auth.uid,
      ...friendDocs.docs.map((friend) => friend.id),
    ]

    recipientIds.forEach((recipientId) => {
      transaction.set(
        db
          .collection("users")
          .doc(recipientId)
          .collection("feedItems")
          .doc(checkInRef.id),
        feedItemFromCheckIn(checkInRef.id, checkIn),
      )
    })

    return {
      recipientIds: recipientIds.filter(
        (recipientId) => recipientId !== request.auth.uid,
      ),
      ownerDisplayName: profile.displayName,
      placeName: location.name,
      children: checkIn.children,
    }
  })

  await Promise.all(
    checkInNotification.recipientIds.map((recipientId) =>
      sendNotificationToUser(recipientId, {
        key: "friendCheckIn",
        values: {
          ownerName: checkInNotification.ownerDisplayName,
          placeName: checkInNotification.placeName,
          children: checkInNotification.children,
        },
        channelId: notificationChannelIds.friendCheckIns,
        data: {
          type: "friend-check-in",
          checkInId: checkInRef.id,
        },
      }),
    ),
  )

  return { checkInId: checkInRef.id }
})

function locationFromPlaceSnapshot(
  snapshot: FirebaseFirestore.DocumentSnapshot | null,
  placeId: string,
) {
  const data = snapshot?.data()
  if (!snapshot?.exists || !data || data.status !== "published") {
    throw new HttpsError("not-found", "Place is no longer available.")
  }

  if (
    typeof data.name !== "string" ||
    typeof data.address !== "string" ||
    typeof data.latitude !== "number" ||
    typeof data.longitude !== "number"
  ) {
    throw new HttpsError("failed-precondition", "Place data is malformed.")
  }

  const attribution =
    typeof data.attribution === "string" ? data.attribution.trim() : ""

  return {
    id: placeId,
    name: data.name,
    address: data.address,
    ...(attribution ? { attribution } : {}),
    latitude: data.latitude,
    longitude: data.longitude,
  }
}
