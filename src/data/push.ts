import { api } from "@/lib/api"
import { ApiPushRegistration } from "@/lib/models"

export async function registerPushRegistration(input: {
  installationId: string
  platform: "ios" | "android"
}) {
  const response = await api
    .post("push_registrations", {
      json: {
        data: {
          type: "push_registration",
          attributes: {
            installationId: input.installationId,
            platform: input.platform,
          },
        },
      },
    })
    .json<ApiPushRegistration>()

  return response
}

export function unregisterPushRegistration(installationId: string) {
  return api.delete(`push_registrations/${installationId}`)
}
