import { queryOptions, useQuery } from "@tanstack/react-query"
import { useIsFocused } from "expo-router"

import { api } from "@/lib/api"
import { ApiFriendship, ApiProfile } from "@/lib/models"

import { useSession } from "./session"

const friendshipsQueryOptions = (userId?: string) =>
  queryOptions({
    queryKey: ["friends", userId ?? "anonymous"],
    queryFn: async () => {
      if (!userId) return []
      const friendships = await getFriendships(userId)
      return friendships
    },
  })

export function useFriendships() {
  const isFocused = useIsFocused()
  const sessionQuery = useSession()
  const user = sessionQuery?.data?.user

  return useQuery({
    ...friendshipsQueryOptions(user?.id),
    enabled: !!user,
    subscribed: isFocused,
  })
}

type Friendship = ApiFriendship & {
  requesterProfile: ApiProfile
  recipientProfile: ApiProfile
}

export async function getFriendships(userId: string) {
  const response = await api
    .get("friendships", {
      searchParams: {
        include: "requester_profile,recipient_profile",
        sort: "created_at",
      },
    })
    .json<Friendship[]>()

  const friendships = response

  return friendships.flatMap((friendship) => {
    const friendProfile =
      friendship.requesterId === userId
        ? friendship.recipientProfile
        : friendship.requesterProfile

    if (!friendProfile) return []

    return [
      {
        ...friendship,
        friendProfile,
      },
    ]
  })
}

export function removeFriendship(friendshipId: string) {
  return api.delete(`friendships/${friendshipId}`)
}
