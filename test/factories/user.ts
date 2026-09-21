import { Factory } from "fishery"

import { ApiFriendCode, ApiProfile, ApiUser } from "@/lib/models"

import { JsonaSerializable } from "../mocks/http/json-api"
import { friendCodeFactory } from "./friend-code"
import { profileFactory } from "./profile"

type UserParams = JsonaSerializable<
  ApiUser & {
    profile?: ApiProfile | null
    friendCode?: ApiFriendCode | null
  }
>

class UserFactory extends Factory<UserParams> {
  unregistered() {
    return this.params({})
  }

  onboarded({ displayName = "Friendo", kids = ["Mia"] } = {}) {
    return this.params({}).associations({
      profile: profileFactory.params({ displayName, kids }).build(),
      friendCode: friendCodeFactory.build(),
    })
  }
}

export const userFactory = UserFactory.define(
  ({ params, sequence, associations }) => {
    return {
      type: "user",
      id: params.id ?? `user-${sequence}`,
      locale: params.locale || null,
      profile: associations.profile || null,
      friendCode: associations.friendCode || null,
      relationshipNames: ["profile", "friendCode"],
    }
  },
)
