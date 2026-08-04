import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"

import {
  getFriendRequests,
  getFriends,
  subscribeToFriendRequests,
  subscribeToFriends,
} from "@/lib/data"
import { useAuth } from "@/providers/auth-provider"

const friendsQueryOptions = (uid?: string) =>
  queryOptions({
    queryKey: ["friends", uid ?? "anonymous"],
    queryFn: async () => {
      const [friends, friendRequests] = await Promise.all([
        getFriends(uid || ""),
        getFriendRequests(uid || ""),
      ])
      return { friends, friendRequests }
    },
  })

export function useFriends() {
  const { firebaseUser } = useAuth()
  const uid = firebaseUser?.uid
  const queryClient = useQueryClient()

  const query = useQuery({
    ...friendsQueryOptions(uid),
    enabled: !!uid,
  })

  useEffect(() => {
    if (!uid) return

    return subscribeToFriends(uid, (friends) => {
      queryClient.setQueryData(friendsQueryOptions(uid).queryKey, (prev) => ({
        friends,
        friendRequests: prev?.friendRequests || [],
      }))
    })
  }, [uid, queryClient])

  useEffect(() => {
    if (!uid) return

    return subscribeToFriendRequests(uid, (friendRequests) => {
      queryClient.setQueryData(friendsQueryOptions(uid).queryKey, (prev) => ({
        friends: prev?.friends || [],
        friendRequests,
      }))
    })
  }, [uid, queryClient])

  return query
}
