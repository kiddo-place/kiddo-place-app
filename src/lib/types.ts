import type * as Location from "expo-location"

export type UserProfile = {
  id?: string
  displayName: string
  children: string[]
  friendCode: string
  inviteCode?: string
  createdAt?: Date
  updatedAt?: Date
}

export type Friend = {
  uid: string
  friendshipId?: string
  displayName: string
  children: string[]
  addedAt?: Date
}

export type FriendRequest = {
  id?: string
  requesterId: string
  requesterDisplayName: string
  requesterChildren: string[]
  createdAt?: Date
}

export type Place = {
  id: string
  name: string
  address: string
  attribution?: string
  latitude: number
  longitude: number
  distanceMeters?: number
}

export type CheckInLocation =
  | {
      kind: "existing"
      placeId: string
    }
  | {
      kind: "new"
      name: string
      address: Location.LocationGeocodedAddress | null
      latitude: number
      longitude: number
    }

export type CheckInLocationDraft =
  | {
      kind: "existing"
      placeId: string
    }
  | {
      kind: "new"
      name: string
      address: Location.LocationGeocodedAddress | null
      latitude: number
      longitude: number
    }

export type CheckInPlaceDraft = Omit<Place, "address"> & {
  address: string | Location.LocationGeocodedAddress | null
}

export type FeedItem = {
  checkInId: string
  ownerId: string
  ownerDisplayName: string
  children: string[]
  location: Place
  note: string
  status: "active" | "checkedOut"
  checkedInAt?: Date
  checkedOutAt?: Date | null
}
