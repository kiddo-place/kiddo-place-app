import { Factory } from "fishery"

import { ApiProfile } from "@/lib/models"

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
