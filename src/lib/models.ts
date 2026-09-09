export type ApiAddress = {
  street?: string | null
  streetNumber?: string | null
  postalCode?: string | null
  city?: string | null
  region?: string | null
  country?: string | null
}

export type ApiProfile = {
  id: string
  displayName: string
  kids: string[]
}

export type ApiFriendCode = {
  id: string
  code: string
}

export type ApiUser = {
  id: string
  locale: string | null
  relationshipNames?: string[]
}

export type ApiPlace = {
  id: string
  name: string
  address: ApiAddress
  latitude: number
  longitude: number
  attribution: string | null
}

export type ApiNewPlace = {
  name: string
  address: ApiAddress
  latitude: number
  longitude: number
}

export type ApiActivity = {
  id: string
  authorId: string | null
  kids: string[]
  note: string | null
  placeId: string | null
  placeSnapshot: ApiPlace
  status: "active" | "ended"
  createdAt: Date
  endedAt: Date | null
}

export type ApiActivityEvent = {
  id: string
  activityId: string
  authorId: string | null
  kind: "ended" | "system_ended"
  createdAt: Date
}

export type ApiFriendship = {
  id: string
  requesterId: string
  recipientId: string
  createdAt: string
}

export type ApiFriendRequest = {
  id: string
  senderId: string
  recipientId: string
  status: "pending" | "accepted"
  friendshipId: string | null
  respondedAt: Date | null
  createdAt: Date
}

export type ApiPushRegistration = {
  id: string
  installationId: string
  platform: "ios" | "android"
}

export type ApiRemoteConfig = {
  key: string
  value: string
}
