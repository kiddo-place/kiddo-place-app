import { Factory } from "fishery"

import { ApiPushRegistration } from "@/lib/models"

import { apiDoc } from "../mocks/json-api"

type PushRegistrationParams = ApiPushRegistration

export const pushRegFactory = Factory.define<PushRegistrationParams>(
  ({ params, sequence }) => {
    return {
      type: "push_registration",
      id: params.id ?? `push_reg-${sequence}`,
      installationId: params.installationId || "factory-installation-id",
      platform: params.platform || "android",
    }
  },
)

export function pushRegDoc(obj: PushRegistrationParams) {
  return apiDoc(obj, [])
}
