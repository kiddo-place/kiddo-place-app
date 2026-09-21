import { Factory } from "fishery"

import { ApiActivity, ApiPlace, ApiProfile, ApiUser } from "@/lib/models"

import { JsonaSerializable } from "../mocks/http/json-api"
import { placeFactory } from "./place"
import { profileFactory } from "./profile"
import { userFactory } from "./user"

type ActivityParams = JsonaSerializable<
  ApiActivity & {
    author?: (ApiUser & { profile?: ApiProfile | null }) | null
    place?: ApiPlace | null
  }
>

class ActivityFactory extends Factory<ActivityParams> {
  ended() {
    return this.params({
      status: "ended",
      endedAt: new Date(),
    })
  }
}

export const activityFactory = ActivityFactory.define(
  ({ params, sequence, associations, transientParams }) => {
    const place = associations.place ?? placeFactory.build()
    const author = transientParams.author ?? userFactory.onboarded().build()

    return {
      type: "activity",
      id: params.id ?? `activity-${sequence}`,
      kids: [],
      note: null,
      status: params.status || "active",
      createdAt: params.createdAt || new Date(),
      endedAt: params.endedAt || params.status === "ended" ? new Date() : null,
      authorId: author.id,
      authorProfileId: author.profile.id,
      placeId: place.id,
      placeSnapshot: { ...place },
      authorProfile: author.profile || profileFactory.build(),
      place: place,
      relationshipNames: ["place", "authorProfile"],
    }
  },
)
