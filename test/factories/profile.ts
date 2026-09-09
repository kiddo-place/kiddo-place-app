import { Factory } from "fishery"

import { ApiProfile } from "@/lib/models"

import { apiDoc } from "../mocks/json-api"

type ProfileParams = ApiProfile

export const profileFactory = Factory.define<ProfileParams>(
  ({ params, sequence }) => {
    return {
      type: "profile",
      id: params.id ?? `profile-${sequence}`,
      displayName: params.displayName || "Tina Test",
      kids: ["Mia"],
    }
  },
)

export function profileDoc(obj: ProfileParams) {
  return apiDoc(obj, [])
}
