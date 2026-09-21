import type {
  ApiActivity,
  ApiAddress,
  ApiFriendRequest,
  ApiFriendship,
  ApiPlace,
  ApiPlaceSnapshot,
  ApiProfile,
} from "@/lib/models"

export const debugCurrentUserId = "debug-user"

const debugCurrentUserProfile: ApiProfile = {
  id: debugCurrentUserId,
  displayName: "Taylor Morgan",
  kids: ["Mia", "Leo"],
}

const debugProfiles: Record<string, ApiProfile> = {
  "debug-friend-1": {
    id: "debug-friend-1",
    displayName: "Jordan Lee",
    kids: ["Sofia"],
  },
  "debug-friend-2": {
    id: "debug-friend-2",
    displayName: "Sam Rivera",
    kids: ["Emi", "Noah"],
  },
  "debug-friend-3": {
    id: "debug-friend-3",
    displayName: "Casey Wong",
    kids: [],
  },
}

function timestamp(hoursAgo: number) {
  return new Date(Date.now() - hoursAgo * 60 * 60 * 1000)
}

function address(street: string, streetNumber: string): ApiAddress {
  return {
    street,
    streetNumber,
    city: "Berlin",
    country: "Germany",
  }
}

function place(id: string, name: string, placeAddress: ApiAddress): ApiPlace {
  return {
    id,
    name,
    address: placeAddress,
    latitude: 52.52,
    longitude: 13.405,
    attribution: null,
  }
}

function snapshot({ id: _id, ...placeSnapshot }: ApiPlace): ApiPlaceSnapshot {
  return placeSnapshot
}

const debugPark = place(
  "debug-check-in-park",
  "Volkspark",
  address("Am Friedrichshain", "1"),
)
const debugCafe = place(
  "debug-check-in-cafe",
  "Kiez Cafe",
  address("Warschauer Str.", "12"),
)
const debugLibrary = place(
  "debug-check-in-library",
  "City Library",
  address("Breite Str.", "36"),
)

export const debugCheckInPlaces: ApiPlace[] = [
  debugPark,
  debugCafe,
  debugLibrary,
]

export const debugFeedItems: ApiActivity[] = [
  {
    id: "debug-current",
    authorId: debugCurrentUserId,
    authorProfile: debugCurrentUserProfile,
    kids: ["Mia", "Leo"],
    note: "We are near the big climbing frame.",
    placeId: debugPark.id,
    placeSnapshot: snapshot(debugPark),
    status: "active",
    createdAt: timestamp(0.75),
    endedAt: null,
  },
  {
    id: "debug-friend-1",
    authorId: debugProfiles["debug-friend-1"].id,
    authorProfile: debugProfiles["debug-friend-1"],
    kids: ["Sofia"],
    note: "The kids are drawing at the back table.",
    placeId: debugCafe.id,
    placeSnapshot: snapshot(debugCafe),
    status: "active",
    createdAt: timestamp(1.5),
    endedAt: null,
  },
  {
    id: "debug-friend-2",
    authorId: debugProfiles["debug-friend-2"].id,
    authorProfile: debugProfiles["debug-friend-2"],
    kids: [],
    note: null,
    placeId: debugLibrary.id,
    placeSnapshot: snapshot(debugLibrary),
    status: "active",
    createdAt: timestamp(2.25),
    endedAt: null,
  },
  {
    id: "debug-past-1",
    authorId: debugProfiles["debug-friend-3"].id,
    authorProfile: debugProfiles["debug-friend-3"],
    kids: ["Nora", "Eli", "Max"],
    note: "A rainy afternoon well spent.",
    placeId: null,
    placeSnapshot: {
      name: "Natural History Museum",
      address: address("Invalidenstr.", "43"),
      latitude: 52.53,
      longitude: 13.38,
      attribution: null,
    },
    status: "ended",
    createdAt: timestamp(25),
    endedAt: timestamp(23),
  },
]

const debugRequestProfiles: ApiProfile[] = [
  {
    id: "debug-request-1",
    displayName: "Alex Johnson",
    kids: ["Ruby", "Theo"],
  },
  {
    id: "debug-request-2",
    displayName: "Morgan Chen",
    kids: [],
  },
]

export const debugFriendRequests: ApiFriendRequest[] = debugRequestProfiles.map(
  (senderProfile, index) => ({
    id: `debug-request-${index + 1}`,
    senderId: senderProfile.id,
    recipientId: debugCurrentUserId,
    senderProfile,
    status: "pending",
    friendshipId: null,
    respondedAt: null,
    createdAt: timestamp(index + 1),
  }),
)

export const debugFriendships: ApiFriendship[] = Object.values(
  debugProfiles,
).map((requesterProfile, index) => ({
  id: `debug-friendship-${index + 1}`,
  requesterId: requesterProfile.id,
  requesterProfile,
  recipientId: debugCurrentUserId,
  recipientProfile: debugCurrentUserProfile,
  createdAt: timestamp((index + 1) * 24),
}))
