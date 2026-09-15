import { queryOptions, useQuery } from "@tanstack/react-query"
import { useIsFocused } from "expo-router"

import { api } from "@/lib/api"
import { ApiFriendRequest, ApiProfile } from "@/lib/models"

import { useSession } from "./session"

const incomingFriendRequestsQueryOptions = (userId?: string) =>
  queryOptions({
    queryKey: ["incomingFriendRequests", userId ?? "anonymous"],
    queryFn: async () => {
      if (!userId) return []
      const friendRequests = await getIncomingFriendRequests(userId)
      return friendRequests
    },
  })

export function useIncomingFriendRequests() {
  const isFocused = useIsFocused()
  const sessionQuery = useSession()
  const user = sessionQuery?.data?.user

  return useQuery({
    ...incomingFriendRequestsQueryOptions(user?.id),
    enabled: !!user,
    subscribed: isFocused,
  })
}

type IncomingFriendRequest = ApiFriendRequest & {
  sender_profile: ApiProfile
}

export async function getIncomingFriendRequests(userId: string) {
  const response = await api
    .get("friend_requests", {
      searchParams: {
        "filter[recipient_id]": userId,
        "filter[status]": "pending",
        include: "sender_profile",
        sort: "-created_at",
      },
    })
    .json<IncomingFriendRequest[]>()

  return response
}

export async function validateFriendCode(code: string) {
  const response = await api
    .post("invite_codes/validate", {
      json: { data: { inviteCode: code } },
    })
    .json<{ valid: boolean }>()

  return response
}

export async function sendFriendRequest(code: string) {
  const response = await api
    .post("friend_requests", {
      json: {
        data: {
          type: "friend_request",
          attributes: { friendCode: code },
        },
      },
    })
    .json<ApiFriendRequest>()

  return response
}

export async function respondToFriendRequest(
  requestId: string,
  action: "accept" | "ignore",
) {
  const response = await api
    .patch(`friend_requests/${requestId}/${action}`, {
      json: {
        data: {
          type: "friend_request",
          id: requestId,
        },
      },
    })
    .json<ApiFriendRequest>()

  return response
}
