import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"

import { getFeed, subscribeToFeed } from "@/lib/data"
import { useAuth } from "@/providers/auth-provider"

const feedQueryOptions = (uid?: string) =>
  queryOptions({
    queryKey: ["feed", uid ?? "anonymous"],
    queryFn: () => getFeed(uid || ""),
    select: (items) => {
      const currentUserCheckin = items.find(
        (item) => item.ownerId === uid && item.status === "active",
      )
      const activeFriendCheckins = items.filter(
        (item) => item.status === "active" && item.ownerId !== uid,
      )
      const pastCheckins = items.filter((item) => item.status === "checkedOut")

      return { currentUserCheckin, activeFriendCheckins, pastCheckins }
    },
  })

export function useFeed() {
  const { firebaseUser } = useAuth()
  const uid = firebaseUser?.uid
  const queryClient = useQueryClient()

  const query = useQuery({
    ...feedQueryOptions(uid),
    enabled: !!uid,
  })

  useEffect(() => {
    if (!uid) return

    return subscribeToFeed(uid, (items) => {
      queryClient.setQueryData(feedQueryOptions(uid).queryKey, items)
    })
  }, [uid, queryClient])

  return query
}
