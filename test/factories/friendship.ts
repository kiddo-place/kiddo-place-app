import { Factory } from "fishery"

import { ApiFriendship, ApiPlace, ApiProfile } from "@/lib/models"

import { JsonaSerializable } from "../mocks/http/json-api"
import { userFactory } from "./user"

type FriendshipParams = JsonaSerializable<
  ApiFriendship & {
    requesterProfile?: ApiProfile | null
    recipientProfile?: ApiPlace | null
  }
>

class FriendshipFactory extends Factory<FriendshipParams> {}

export const friendshipFactory = FriendshipFactory.define(
  ({ params, sequence, transientParams }) => {
    const requester =
      transientParams.requester ??
      userFactory.onboarded({ displayName: "Requester" }).build()
    const recipient =
      transientParams.recipient ??
      userFactory.onboarded({ displayName: "Recipient" }).build()

    return {
      type: "friendship",
      id: params.id ?? `friendship-${sequence}`,
      recipientId: recipient.id,
      recipientProfile: recipient.profile,
      requesterId: requester.id,
      requesterProfile: requester.profile,
      createdAt: new Date(),
      relationshipNames: ["recipientProfile", "requesterProfile"],
    }
  },
)
