import { Factory } from "fishery"

import { ApiActivityEvent } from "@/lib/models"

import { JsonaSerializable } from "../mocks/http/json-api"

type ActivityEventParams = JsonaSerializable<ApiActivityEvent>

class ActivityEventFactory extends Factory<ActivityEventParams> {}

export const activityEventFactory = ActivityEventFactory.define(
  ({ params, sequence }) => {
    return {
      type: "activity_event",
      id: params.id ?? `activity-event-${sequence}`,
      activityId: params.activityId ?? "-",
      authorId: params.authorId ?? "-",
      kind: params.kind ?? ("ended" as "ended" | "system_ended"),
      createdAt: new Date(),
      relationshipNames: [],
    }
  },
)
