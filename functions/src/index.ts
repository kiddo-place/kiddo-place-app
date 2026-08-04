import { initializeApp } from "firebase-admin/app"
import { FieldValue, getFirestore } from "firebase-admin/firestore"
import {
  HttpsError,
  onCall,
  type CallableRequest,
} from "firebase-functions/v2/https"

initializeApp()

const db = getFirestore()
const REGION = "europe-west3"
const MAX_CHILDREN = 12

type Profile = {
  displayName: string
  children: string[]
  friendCode: string
  friendCodeNormalized: string
}
type Location = {
  id: string
  name: string
  address: string
  latitude: number
  longitude: number
}

function requireUid(request: CallableRequest<unknown>) {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "You must be signed in.")
  }
  return request.auth.uid
}

function normalizeCode(value: unknown) {
  if (typeof value !== "string") return ""
  return value.trim().toUpperCase()
}

function parseDisplayName(value: unknown) {
  if (typeof value !== "string")
    throw new HttpsError("invalid-argument", "Enter a display name.")
  const displayName = value.trim()
  if (displayName.length < 1 || displayName.length > 80) {
    throw new HttpsError(
      "invalid-argument",
      "Display names must be 1 to 80 characters.",
    )
  }
  return displayName
}

function parseChildren(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > MAX_CHILDREN) {
    throw new HttpsError("invalid-argument", "Add up to 12 children.")
  }

  return value.map((child, index) => {
    if (typeof child !== "string") {
      throw new HttpsError("invalid-argument", "Child names must be text.")
    }
    const name = child.trim()
    if (!name || name.length > 80) {
      throw new HttpsError(
        "invalid-argument",
        `Child ${index + 1} needs a name.`,
      )
    }
    return name
  })
}

function storedChildren(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((child) => {
    if (typeof child === "string") return [child]
    if (
      child &&
      typeof child === "object" &&
      "name" in child &&
      typeof child.name === "string"
    ) {
      return [child.name]
    }
    return []
  })
}

function randomFriendCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  return Array.from(
    { length: 6 },
    () => alphabet[Math.floor(Math.random() * alphabet.length)],
  ).join("")
}

function profileFromSnapshot(
  snapshot: FirebaseFirestore.DocumentSnapshot,
): Profile {
  const data = snapshot.data()
  if (!data)
    throw new HttpsError("failed-precondition", "Your profile is missing.")
  return {
    displayName: String(data.displayName),
    children: storedChildren(data.children),
    friendCode: String(data.friendCode),
    friendCodeNormalized: String(data.friendCodeNormalized),
  }
}

function friendSnapshot(uid: string, profile: Profile) {
  return {
    uid,
    displayName: profile.displayName,
    children: profile.children,
    addedAt: FieldValue.serverTimestamp(),
  }
}

export const validateFriendCode = onCall(
  { region: REGION },
  async (request) => {
    requireUid(request)
    const code = normalizeCode(request.data?.code)
    if (!code) throw new HttpsError("invalid-argument", "Enter a friend code.")

    const snapshot = await db.collection("friendCodes").doc(code).get()
    if (!snapshot.exists)
      throw new HttpsError("not-found", "That friend code was not found.")

    return { valid: true }
  },
)

export const createProfile = onCall({ region: REGION }, async (request) => {
  const uid = requireUid(request)
  const inviteCode = normalizeCode(request.data?.inviteCode)
  if (!inviteCode)
    throw new HttpsError("invalid-argument", "A friend code is required.")
  const displayName = parseDisplayName(request.data?.displayName)
  const children = parseChildren(request.data?.children)

  const userRef = db.collection("users").doc(uid)
  const inviteRef = db.collection("friendCodes").doc(inviteCode)
  const friendCode = randomFriendCode()
  const friendCodeRef = db.collection("friendCodes").doc(friendCode)

  await db.runTransaction(async (transaction) => {
    const [userSnapshot, inviteSnapshot, newCodeSnapshot] = await Promise.all([
      transaction.get(userRef),
      transaction.get(inviteRef),
      transaction.get(friendCodeRef),
    ])
    if (userSnapshot.exists)
      throw new HttpsError("already-exists", "Your profile already exists.")
    if (!inviteSnapshot.exists)
      throw new HttpsError("not-found", "That friend code was not found.")
    if (newCodeSnapshot.exists)
      throw new HttpsError("aborted", "Please try again.")

    const inviterId = String(inviteSnapshot.get("ownerId") ?? "")
    const inviterRef = db.collection("users").doc(inviterId)
    const inviterSnapshot = inviterId ? await transaction.get(inviterRef) : null
    const newProfile: Profile = {
      displayName,
      children,
      friendCode,
      friendCodeNormalized: friendCode,
    }

    transaction.set(userRef, {
      ...newProfile,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    })
    transaction.set(friendCodeRef, {
      ownerId: uid,
      ownerDisplayName: displayName,
      createdAt: FieldValue.serverTimestamp(),
    })

    if (inviterSnapshot?.exists && inviterId !== uid) {
      const inviterProfile = profileFromSnapshot(inviterSnapshot)
      transaction.set(
        userRef.collection("friends").doc(inviterId),
        friendSnapshot(inviterId, inviterProfile),
      )
      transaction.set(
        inviterRef.collection("friends").doc(uid),
        friendSnapshot(uid, newProfile),
      )
    }
  })

  return { friendCode }
})

export const sendFriendRequest = onCall({ region: REGION }, async (request) => {
  const uid = requireUid(request)
  const code = normalizeCode(request.data?.code)
  if (!code) throw new HttpsError("invalid-argument", "Enter a friend code.")

  const codeSnapshot = await db.collection("friendCodes").doc(code).get()
  if (!codeSnapshot.exists)
    throw new HttpsError("not-found", "That friend code was not found.")
  const targetId = String(codeSnapshot.get("ownerId"))
  if (targetId === uid)
    throw new HttpsError("invalid-argument", "You cannot add yourself.")

  const [
    senderSnapshot,
    targetSnapshot,
    friendSnapshotForCheck,
    requestSnapshot,
  ] = await Promise.all([
    db.collection("users").doc(uid).get(),
    db.collection("users").doc(targetId).get(),
    db.collection("users").doc(uid).collection("friends").doc(targetId).get(),
    db
      .collection("users")
      .doc(targetId)
      .collection("friendRequests")
      .doc(uid)
      .get(),
  ])
  if (!senderSnapshot.exists || !targetSnapshot.exists) {
    throw new HttpsError(
      "failed-precondition",
      "Both profiles must be onboarded first.",
    )
  }
  if (friendSnapshotForCheck.exists || requestSnapshot.exists) {
    throw new HttpsError(
      "already-exists",
      "You are already friends or have a pending request.",
    )
  }

  const sender = profileFromSnapshot(senderSnapshot)
  const target = profileFromSnapshot(targetSnapshot)
  const batch = db.batch()
  batch.set(
    db.collection("users").doc(targetId).collection("friendRequests").doc(uid),
    {
      requesterId: uid,
      requesterDisplayName: sender.displayName,
      requesterChildren: sender.children,
      recipientId: targetId,
      recipientDisplayName: target.displayName,
      createdAt: FieldValue.serverTimestamp(),
    },
  )
  batch.set(
    db.collection("users").doc(uid).collection("sentRequests").doc(targetId),
    {
      recipientId: targetId,
      recipientDisplayName: target.displayName,
      createdAt: FieldValue.serverTimestamp(),
    },
  )
  await batch.commit()
  return { recipientId: targetId }
})

export const respondToFriendRequest = onCall(
  { region: REGION },
  async (request) => {
    const uid = requireUid(request)
    const requesterId =
      typeof request.data?.requesterId === "string"
        ? request.data.requesterId
        : ""
    const action = request.data?.action
    if (!requesterId || (action !== "accept" && action !== "ignore")) {
      throw new HttpsError(
        "invalid-argument",
        "Invalid friend request response.",
      )
    }

    const requestRef = db
      .collection("users")
      .doc(uid)
      .collection("friendRequests")
      .doc(requesterId)
    const requesterRef = db.collection("users").doc(requesterId)
    const recipientRef = db.collection("users").doc(uid)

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

      transaction.delete(requestRef)
      transaction.delete(requesterRef.collection("sentRequests").doc(uid))
      if (action === "accept") {
        const requester = profileFromSnapshot(requesterSnapshot)
        const recipient = profileFromSnapshot(recipientSnapshot)
        transaction.set(
          recipientRef.collection("friends").doc(requesterId),
          friendSnapshot(requesterId, requester),
        )
        transaction.set(
          requesterRef.collection("friends").doc(uid),
          friendSnapshot(uid, recipient),
        )
      }
    })

    return { accepted: action === "accept" }
  },
)

export const removeFriend = onCall({ region: REGION }, async (request) => {
  const uid = requireUid(request)
  const friendId =
    typeof request.data?.friendId === "string" ? request.data.friendId : ""
  if (!friendId || friendId === uid)
    throw new HttpsError("invalid-argument", "Invalid friend.")

  const batch = db.batch()
  batch.delete(
    db.collection("users").doc(uid).collection("friends").doc(friendId),
  )
  batch.delete(
    db.collection("users").doc(friendId).collection("friends").doc(uid),
  )
  const oldFeed = await db
    .collection("users")
    .doc(uid)
    .collection("feedItems")
    .where("ownerId", "==", friendId)
    .limit(498)
    .get()
  oldFeed.docs.forEach((snapshot) => batch.delete(snapshot.ref))
  await batch.commit()
  return { removed: true }
})

function parseLocation(value: unknown): Location {
  if (!value || typeof value !== "object")
    throw new HttpsError("invalid-argument", "Choose a location.")
  const location = value as Record<string, unknown>
  if (
    typeof location.id !== "string" ||
    typeof location.name !== "string" ||
    typeof location.address !== "string" ||
    typeof location.latitude !== "number" ||
    typeof location.longitude !== "number"
  ) {
    throw new HttpsError("invalid-argument", "Choose a valid location.")
  }
  return {
    id: location.id,
    name: location.name.slice(0, 120),
    address: location.address.slice(0, 240),
    latitude: location.latitude,
    longitude: location.longitude,
  }
}

function parseSelectedChildren(value: unknown, profile: Profile) {
  if (!Array.isArray(value)) {
    throw new HttpsError("invalid-argument", "Choose valid children.")
  }
  const children = value.map((child) => {
    if (typeof child !== "string") {
      throw new HttpsError("invalid-argument", "Choose valid children.")
    }
    return child
  })
  const selected = profile.children.filter((child) => children.includes(child))
  if (selected.length !== children.length)
    throw new HttpsError(
      "invalid-argument",
      "Choose children from your profile.",
    )
  return selected
}

export const updateProfile = onCall({ region: REGION }, async (request) => {
  const uid = requireUid(request)
  const userRef = db.collection("users").doc(uid)
  const userSnapshot = await userRef.get()
  profileFromSnapshot(userSnapshot)

  const displayName = parseDisplayName(request.data?.displayName)
  const children = parseChildren(request.data?.children)
  const friendDocs = await userRef.collection("friends").get()
  const activeCheckIns = await db
    .collection("checkIns")
    .where("ownerId", "==", uid)
    .where("status", "==", "active")
    .get()
  const recipientIds = [uid, ...friendDocs.docs.map((friend) => friend.id)]
  const batch = db.batch()

  batch.update(userRef, {
    displayName,
    children,
    updatedAt: FieldValue.serverTimestamp(),
  })
  friendDocs.docs.forEach((friend) => {
    batch.set(friend.ref, { displayName, children }, { merge: true })
  })
  activeCheckIns.docs.forEach((checkIn) => {
    batch.update(checkIn.ref, { ownerDisplayName: displayName, children })
    recipientIds.forEach((recipientId) => {
      batch.set(
        db
          .collection("users")
          .doc(recipientId)
          .collection("feedItems")
          .doc(checkIn.id),
        { ownerDisplayName: displayName, children },
        { merge: true },
      )
    })
  })
  await batch.commit()
  return { updated: true }
})

export const createCheckIn = onCall({ region: REGION }, async (request) => {
  const uid = requireUid(request)
  const userSnapshot = await db.collection("users").doc(uid).get()
  const profile = profileFromSnapshot(userSnapshot)
  const location = parseLocation(request.data?.location)
  const children = parseSelectedChildren(request.data?.children, profile)
  const note =
    typeof request.data?.note === "string"
      ? request.data.note.trim().slice(0, 240)
      : ""

  const activeCheckIn = await db
    .collection("checkIns")
    .where("ownerId", "==", uid)
    .where("status", "==", "active")
    .limit(1)
    .get()
  if (!activeCheckIn.empty)
    throw new HttpsError(
      "already-exists",
      "Check out of your current check-in first.",
    )

  const friendDocs = await userSnapshot.ref.collection("friends").get()
  const recipientIds = [uid, ...friendDocs.docs.map((friend) => friend.id)]
  const checkInRef = db.collection("checkIns").doc()
  const checkIn = {
    ownerId: uid,
    ownerDisplayName: profile.displayName,
    children,
    location,
    note,
    status: "active",
    checkedInAt: FieldValue.serverTimestamp(),
    checkedOutAt: null,
  }

  const batch = db.batch()
  batch.set(checkInRef, checkIn)
  recipientIds.forEach((recipientId) => {
    batch.set(
      db
        .collection("users")
        .doc(recipientId)
        .collection("feedItems")
        .doc(checkInRef.id),
      {
        ...checkIn,
        checkInId: checkInRef.id,
      },
    )
  })
  await batch.commit()
  return { checkInId: checkInRef.id }
})

export const checkout = onCall({ region: REGION }, async (request) => {
  const uid = requireUid(request)
  const checkInId =
    typeof request.data?.checkInId === "string" ? request.data.checkInId : ""
  if (!checkInId) throw new HttpsError("invalid-argument", "Choose a check-in.")

  const checkInRef = db.collection("checkIns").doc(checkInId)
  const checkInSnapshot = await checkInRef.get()
  if (!checkInSnapshot.exists || checkInSnapshot.get("ownerId") !== uid) {
    throw new HttpsError(
      "permission-denied",
      "You can only check out your own check-in.",
    )
  }
  if (checkInSnapshot.get("status") !== "active") return { checkedOut: true }

  const friendDocs = await db
    .collection("users")
    .doc(uid)
    .collection("friends")
    .get()
  const recipientIds = [uid, ...friendDocs.docs.map((friend) => friend.id)]
  const checkedOutAt = FieldValue.serverTimestamp()
  const batch = db.batch()
  batch.set(checkInRef, { status: "checkedOut", checkedOutAt }, { merge: true })
  recipientIds.forEach((recipientId) => {
    batch.set(
      db
        .collection("users")
        .doc(recipientId)
        .collection("feedItems")
        .doc(checkInId),
      {
        status: "checkedOut",
        checkedOutAt,
      },
      { merge: true },
    )
  })
  await batch.commit()
  return { checkedOut: true }
})
