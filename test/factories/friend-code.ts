import { Factory } from "fishery"

import { ApiFriendCode } from "@/lib/models"

type FriendCodeParams = ApiFriendCode

export const friendCodeFactory = Factory.define<FriendCodeParams>(
  ({ params, sequence }) => {
    return {
      type: "friend_code",
      id: params.id ?? `friend_code-${sequence}`,
      code: params.code || "KIDDO7",
    }
  },
)
