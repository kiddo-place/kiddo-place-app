import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
} from "@react-native-firebase/firestore"

import type { AppLocale } from "@/i18n"

import { callFunction, firebaseFirestore } from "./firebase"
import type {
  FeedItem,
  Friend,
  FriendRequest,
  CheckInLocation,
  UserProfile,
} from "./types"

function normalizeChildren(value: unknown): string[] {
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

export async function getProfile(uid: string) {
  const snapshot = await getDoc(doc(firebaseFirestore, "users", uid))
  if (!snapshot.exists()) return null
  const data = snapshot.data()
  return { ...data, children: normalizeChildren(data.children) } as UserProfile
}

function feedQuery(uid: string) {
  const feed = collection(firebaseFirestore, "users", uid, "feedItems")
  return query(feed, orderBy("checkedInAt", "desc"), limit(50))
}

function feedItemFromDocument(
  document: { data: () => Record<string, unknown> },
  checkInId?: string,
) {
  const data = document.data()
  return {
    ...data,
    ...(checkInId ? { checkInId } : {}),
    children: normalizeChildren(data.children),
  } as FeedItem
}

export async function getFeed(uid: string) {
  const snapshot = await getDocs(feedQuery(uid))
  return snapshot.docs.map((document) => feedItemFromDocument(document))
}

export async function getCheckIn(uid: string, checkInId: string) {
  const snapshot = await getDoc(
    doc(firebaseFirestore, "users", uid, "feedItems", checkInId),
  )
  if (!snapshot.exists()) return null

  return feedItemFromDocument(snapshot, checkInId)
}

export function subscribeToFeed(
  uid: string,
  onChange: (items: FeedItem[]) => void,
) {
  return onSnapshot(feedQuery(uid), (snapshot) => {
    onChange(snapshot.docs.map((document) => feedItemFromDocument(document)))
  })
}

export async function getFriends(uid: string) {
  const friends = collection(firebaseFirestore, "users", uid, "friends")
  const snapshot = await getDocs(query(friends, orderBy("displayName", "asc")))

  return snapshot.docs.map((document) => {
    const data = document.data()

    return {
      ...data,
      children: normalizeChildren(data.children),
    } as Friend
  })
}

export function subscribeToFriends(
  uid: string,
  onChange: (friends: Friend[]) => void,
) {
  const friends = collection(firebaseFirestore, "users", uid, "friends")
  return onSnapshot(
    query(friends, orderBy("displayName", "asc")),
    (snapshot) => {
      onChange(
        snapshot.docs.map((document) => {
          const data = document.data()
          return {
            ...data,
            children: normalizeChildren(data.children),
          } as Friend
        }),
      )
    },
  )
}

export async function getFriendRequests(uid: string) {
  const requests = collection(firebaseFirestore, "users", uid, "friendRequests")
  const snapshot = await getDocs(query(requests, orderBy("createdAt", "desc")))

  return snapshot.docs.map((document) => {
    const data = document.data()

    return {
      ...data,
      requesterChildren: normalizeChildren(data.requesterChildren),
    } as FriendRequest
  })
}

export function subscribeToFriendRequests(
  uid: string,
  onChange: (requests: FriendRequest[]) => void,
) {
  const requests = collection(firebaseFirestore, "users", uid, "friendRequests")
  return onSnapshot(
    query(requests, orderBy("createdAt", "desc")),
    (snapshot) => {
      onChange(
        snapshot.docs.map((document) => {
          const data = document.data()
          return {
            ...data,
            requesterChildren: normalizeChildren(data.requesterChildren),
          } as FriendRequest
        }),
      )
    },
  )
}

export function validateFriendCode(code: string) {
  return callFunction<{ code: string }, { valid: boolean }>(
    "validateFriendCode",
    { code },
  )
}

export function createProfile(input: {
  inviteCode: string
  displayName: string
  children: string[]
  locale: AppLocale
}) {
  return callFunction<typeof input, { friendCode: string }>(
    "createProfile",
    input,
  )
}

export function registerDeviceToken(input: {
  token: string
  platform: "ios" | "android"
}) {
  return callFunction<typeof input, { registered: boolean }>(
    "registerDeviceToken",
    input,
  )
}

export function unregisterDeviceToken(token: string) {
  return callFunction<{ token: string }, { unregistered: boolean }>(
    "unregisterDeviceToken",
    { token },
  )
}

export function updateProfile(input: {
  displayName: string
  children: string[]
  locale: AppLocale
}) {
  return callFunction<typeof input, { updated: boolean }>(
    "updateProfile",
    input,
  )
}

export function sendFriendRequest(code: string) {
  return callFunction<{ code: string }, { recipientId: string }>(
    "sendFriendRequest",
    { code },
  )
}

export function respondToFriendRequest(
  requesterId: string,
  action: "accept" | "ignore",
) {
  return callFunction<
    { requesterId: string; action: "accept" | "ignore" },
    { accepted: boolean }
  >("respondToFriendRequest", { requesterId, action })
}

export function removeFriend(friendId: string) {
  return callFunction<{ friendId: string }, { removed: boolean }>(
    "removeFriend",
    { friendId },
  )
}

export function deleteAccount(input: { confirmation: string }) {
  return callFunction<typeof input, { deleted: boolean }>(
    "deleteAccount",
    input,
  )
}

export function createCheckIn(input: {
  location: CheckInLocation
  children: string[]
  note: string
}) {
  return callFunction<typeof input, { checkInId: string }>(
    "createCheckIn",
    input,
  )
}

export function checkout(checkInId: string) {
  return callFunction<{ checkInId: string }, { checkedOut: boolean }>(
    "checkout",
    { checkInId },
  )
}
