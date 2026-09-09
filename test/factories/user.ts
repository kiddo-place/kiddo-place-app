import { Factory } from "fishery"

import { ApiFriendCode, ApiProfile, ApiUser } from "@/lib/models"

import { apiDoc } from "../mocks/json-api"
import { friendCodeFactory } from "./friend-code"
import { profileFactory } from "./profile"

type UserParams = ApiUser & {
  profile?: ApiProfile | null
  friendCode?: ApiFriendCode | null
}

class UserFactory extends Factory<UserParams> {
  unregistered() {
    return this.params({})
  }

  onboarded() {
    return this.params({}).associations({
      profile: profileFactory.build(),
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

export function userDoc(obj: UserParams) {
  return apiDoc(obj, ["profile", "friend_code"])
}
