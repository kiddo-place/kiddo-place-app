import { Factory } from "fishery"

import { ApiFriendRequest, ApiProfile } from "@/lib/models"

import { JsonaSerializable } from "../mocks/http/json-api"
import { userFactory } from "./user"

type FriendRequestParams = JsonaSerializable<
  ApiFriendRequest & {
    senderProfile?: ApiProfile | null
  }
>

class FriendRequestFactory extends Factory<FriendRequestParams> {}

export const friendRequestFactory = FriendRequestFactory.define(
  ({ params, sequence, transientParams }) => {
    const sender =
      transientParams.sender ??
      userFactory.onboarded({ displayName: "Sender" }).build()
    const recipient =
      transientParams.recipient ??
      userFactory.onboarded({ displayName: "Recipient" }).build()

    return {
      type: "friend_request",
      id: params.id ?? `friend_request-${sequence}`,
      senderId: sender.id,
      recipientId: recipient.id,
      senderProfile: sender.profile,
      status: "pending" as const,
      friendshipId: null,
      respondedAt: null,
      createdAt: new Date(),
      relationshipNames: ["senderProfile"],
    }
  },
)
