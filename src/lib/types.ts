import type { Timestamp } from "@react-native-firebase/firestore"
import type * as Location from "expo-location"

import type { AppLocale } from "@/i18n"

export type UserProfile = {
  displayName: string
  children: string[]
  friendCode: string
  inviteCode?: string
  locale?: AppLocale
  createdAt?: Timestamp
  updatedAt?: Timestamp
}

export type Friend = {
  uid: string
  displayName: string
  children: string[]
  addedAt?: Timestamp
}

export type FriendRequest = {
  requesterId: string
  requesterDisplayName: string
  requesterChildren: string[]
  createdAt?: Timestamp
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
      address: string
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
  checkedInAt?: Timestamp
  checkedOutAt?: Timestamp | null
}
