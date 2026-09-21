import { queryOptions, useQuery } from "@tanstack/react-query"
import { useIsFocused } from "expo-router"

import { api } from "@/lib/api"
import {
  ApiActivity,
  ApiActivityEvent,
  ApiNewPlace,
  ApiProfile,
} from "@/lib/models"

import { useSession } from "./session"

const feedOptions = (userId?: string) =>
  queryOptions({
    queryKey: ["feed"],
    queryFn: async () => {
      if (!userId)
        return {
          currentUser: [],
          activeFriends: [],
          past: [],
        }

      const [currentUser, activeFriends, past] = await Promise.all([
        getCurrentUserActiveActivities(userId),
        getFriendsActiveActivities(userId),
        getEndedActivities(),
      ])

      return { currentUser, activeFriends, past }
    },
  })

export function useFeed() {
  const isFocused = useIsFocused()
  const sessionQuery = useSession()
  const user = sessionQuery?.data?.user

  return useQuery({
    ...feedOptions(user?.id),
    enabled: !!user,
    subscribed: isFocused,
  })
}

// ## current user's active activities

const currentUserActiveActivitiesOptions = (userId?: string) =>
  queryOptions({
    queryKey: ["activities", { status: "active", author: "currentUser" }],
    queryFn: async () => {
      if (!userId) return []
      return getCurrentUserActiveActivities(userId)
    },
  })

type CurrentUserActiveActivity = ApiActivity & {
  authorProfile: ApiProfile
}

export function useCurrentUserActiveActivities() {
  const isFocused = useIsFocused()
  const sessionQuery = useSession()
  const user = sessionQuery?.data?.user

  return useQuery({
    ...currentUserActiveActivitiesOptions(user?.id),
    enabled: !!user,
    subscribed: isFocused,
  })
}

async function getCurrentUserActiveActivities(userId: string) {
  const response = await api
    .get("activities", {
      searchParams: {
        include: "author_profile",
        "filter[author_id]": userId,
        "filter[status]": "active",
        sort: "-created_at",
        "page[limit]": "5",
      },
    })
    .json<CurrentUserActiveActivity[]>()

  return response
}

// ## friends' active activities

const friendsActiveActivitiesOptions = (userId?: string) =>
  queryOptions({
    queryKey: ["activities", { status: "active", author: "friends" }],
    queryFn: async () => {
      if (!userId) return []
      return getFriendsActiveActivities(userId)
    },
  })

type FriendsActiveActivity = ApiActivity & {
  authorProfile: ApiProfile
}

export function useFriendsActiveActivities() {
  const isFocused = useIsFocused()
  const sessionQuery = useSession()
  const user = sessionQuery?.data?.user

  return useQuery({
    ...friendsActiveActivitiesOptions(user?.id),
    enabled: !!user,
    subscribed: isFocused,
  })
}

async function getFriendsActiveActivities(userId: string) {
  const response = await api
    .get("activities", {
      searchParams: {
        include: "author_profile",
        "filter[author_id][not_equals]": userId,
        "filter[status]": "active",
        sort: "-created_at",
        "page[limit]": "50",
      },
    })
    .json<FriendsActiveActivity[]>()

  return response
}

// ## ended activities

const endedActivitiesOptions = (userId?: string) =>
  queryOptions({
    queryKey: ["activities", { status: "ended" }],
    queryFn: async () => {
      if (!userId) return []
      return getEndedActivities()
    },
  })

type EndedActivity = ApiActivity & {
  authorProfile: ApiProfile
}

export function useEndedActivities() {
  const isFocused = useIsFocused()
  const sessionQuery = useSession()
  const user = sessionQuery?.data?.user

  return useQuery({
    ...endedActivitiesOptions(user?.id),
    enabled: !!user,
    subscribed: isFocused,
  })
}

async function getEndedActivities() {
  const response = await api
    .get("activities", {
      searchParams: {
        include: "author_profile",
        "filter[status]": "ended",
        sort: "-created_at",
        "page[limit]": "50",
      },
    })
    .json<EndedActivity[]>()

  return response
}

// ## standalone activity

const activityOptions = (id: string) =>
  queryOptions({
    queryKey: ["activities", id],
    queryFn: async () => {
      return getActivity(id)
    },
  })

type SingleActivity = ApiActivity & {
  authorProfile: ApiProfile
}

export function useActivity(id: string) {
  const isFocused = useIsFocused()
  const sessionQuery = useSession()
  const user = sessionQuery?.data?.user

  return useQuery({
    ...activityOptions(id),
    enabled: !!user,
    subscribed: isFocused,
  })
}

async function getActivity(id: string) {
  const response = await api
    .get(`activities/${id}`, {
      searchParams: {
        include: "author_profile",
      },
    })
    .json<SingleActivity>()

  return response
}

// ## end an activity

type EndedActivityEvent = ApiActivityEvent

export async function endActivity(activityId: string) {
  const response = await api
    .post("activity_events", {
      json: {
        data: {
          type: "activity_event",
          attributes: {
            activityId,
            kind: "ended",
          },
        },
      },
    })
    .json<EndedActivityEvent>()

  return response
}

// ## create an activity

type CreatedActivity = ApiActivity

export async function createActivity(attributes: {
  newPlace?: ApiNewPlace
  placeId?: string
  kids: string[]
  note: string
}) {
  const response = await api
    .post("activities", {
      json: {
        data: {
          type: "activity",
          attributes,
        },
      },
    })
    .json<CreatedActivity>()

  return response
}
