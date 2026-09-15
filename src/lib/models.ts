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
}

export type ApiPlace = {
  id: string
  name: string
  address: ApiAddress
  latitude: number
  longitude: number
  attribution: string | null
}

export type ApiPlaceSnapshot = Omit<ApiPlace, "id">

export type ApiNewPlace = {
  name: string
  address: ApiAddress
  latitude: number
  longitude: number
}

export type ApiCreateActivity = {
  note?: string | null
  kids: string[]
} & ({ placeId: string } | { newPlace: ApiNewPlace })

export type ApiActivity = {
  id: string
  authorId: string | null
  authorProfile: ApiProfile
  kids: string[]
  note: string | null
  placeId: string | null
  placeSnapshot: ApiPlaceSnapshot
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
  requesterProfile: ApiProfile
  recipientId: string
  recipientProfile: ApiProfile
  createdAt: Date
}

export type ApiFriendRequest = {
  id: string
  senderId: string
  recipientId: string
  senderProfile: ApiProfile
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

export type ApiRemoteConfig<TKey extends string = string> = {
  id: string
  key: TKey
  value: ApiRemoteConfigValue<TKey>
}

type ApiRemoteConfigValues = {
  "mapbox-api-token": { token: string }
}

type ApiRemoteConfigValue<TKey extends string> =
  TKey extends keyof ApiRemoteConfigValues
    ? ApiRemoteConfigValues[TKey]
    : Record<string, any>
