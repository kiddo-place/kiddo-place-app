import { queryOptions, useQuery } from "@tanstack/react-query"
import { useIsFocused } from "expo-router"

import { ApiFriendship } from "@/lib/models"

import { getIncomingFriendRequests } from "./friendRequests"
import { getFriendships } from "./friendships"
import { useSession } from "./session"

const friendsQueryOptions = (userId?: string) =>
  queryOptions({
    queryKey: ["friends", userId ?? "anonymous"],
    queryFn: async () => {
      if (!userId)
        return {
          friendships: [],
          incomingRequests: [],
        }

      const [friendships, incomingRequests] = await Promise.all([
        getFriendships(userId),
        getIncomingFriendRequests(userId),
      ])
      return { friendships, incomingRequests }
    },
  })

export function useFriends() {
  const isFocused = useIsFocused()
  const sessionQuery = useSession()
  const user = sessionQuery?.data?.user

  return useQuery({
    ...friendsQueryOptions(user?.id),
    enabled: !!user,
    subscribed: isFocused,
  })
}

export function getFriend(
  friendship: ApiFriendship,
  currentUserId: string | undefined,
) {
  // TODO: having this function is kinda ugly. would be neat if "friend" is a calculated
  // property from the API?

  if (!currentUserId) {
    throw new Error("User not loaded")
  }

  if (friendship.recipientId === currentUserId) {
    return {
      id: friendship.requesterId,
      profile: friendship.requesterProfile,
    }
  }

  return {
    id: friendship.recipientId,
    profile: friendship.recipientProfile,
  }
}
