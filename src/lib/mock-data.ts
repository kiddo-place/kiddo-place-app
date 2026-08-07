import type { FeedItem, Friend, FriendRequest, Place } from "@/lib/types"

export const debugCurrentUserId = "debug-user"
export const debugFriendCode = "KIDDO7"

function timestamp(hoursAgo: number) {
  const date = new Date(Date.now() - hoursAgo * 60 * 60 * 1000)
  return {
    toDate: () => date,
  } as NonNullable<FeedItem["checkedInAt"]>
}

function place(
  id: string,
  name: string,
  address: string,
  distanceMeters?: number,
): Place {
  return {
    id,
    name,
    address,
    latitude: 52.52,
    longitude: 13.405,
    distanceMeters,
  }
}

export const debugCheckInPlaces: Place[] = [
  place("debug-check-in-park", "Volkspark", "Am Friedrichshain 1, Berlin", 240),
  place("debug-check-in-cafe", "Kiez Cafe", "Warschauer Str. 12, Berlin", 850),
  place(
    "debug-check-in-library",
    "City Library",
    "Breite Str. 36, Berlin",
    1_400,
  ),
]

export const debugFeedItems: FeedItem[] = [
  {
    checkInId: "debug-current",
    ownerId: debugCurrentUserId,
    ownerDisplayName: "Taylor Morgan",
    children: ["Mia", "Leo"],
    location: place("debug-park", "Volkspark", "Am Friedrichshain 1, Berlin"),
    note: "We are near the big climbing frame.",
    status: "active",
    checkedInAt: timestamp(0.75),
  },
  {
    checkInId: "debug-friend-1",
    ownerId: "debug-friend-1",
    ownerDisplayName: "Jordan Lee",
    children: ["Sofia"],
    location: place("debug-cafe", "Kiez Cafe", "Warschauer Str. 12, Berlin"),
    note: "The kids are drawing at the back table.",
    status: "active",
    checkedInAt: timestamp(1.5),
  },
  {
    checkInId: "debug-friend-2",
    ownerId: "debug-friend-2",
    ownerDisplayName: "Sam Rivera",
    children: [],
    location: place("debug-library", "City Library", "Breite Str. 36, Berlin"),
    note: "",
    status: "active",
    checkedInAt: timestamp(2.25),
  },
  {
    checkInId: "debug-past-1",
    ownerId: "debug-friend-3",
    ownerDisplayName: "Casey Wong",
    children: ["Nora", "Eli", "Max"],
    location: place(
      "debug-museum",
      "Natural History Museum",
      "Invalidenstr. 43, Berlin",
    ),
    note: "A rainy afternoon well spent.",
    status: "checkedOut",
    checkedInAt: timestamp(25),
    checkedOutAt: timestamp(23),
  },
]

export const debugFriendRequests: FriendRequest[] = [
  {
    requesterId: "debug-request-1",
    requesterDisplayName: "Alex Johnson",
    requesterChildren: ["Ruby", "Theo"],
  },
  {
    requesterId: "debug-request-2",
    requesterDisplayName: "Morgan Chen",
    requesterChildren: [],
  },
]

export const debugFriends: Friend[] = [
  {
    uid: "debug-friend-1",
    displayName: "Jordan Lee",
    children: ["Sofia"],
  },
  {
    uid: "debug-friend-2",
    displayName: "Sam Rivera",
    children: ["Emi", "Noah"],
  },
  {
    uid: "debug-friend-3",
    displayName: "Casey Wong",
    children: [],
  },
]
