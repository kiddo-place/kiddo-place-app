import { api } from "@/lib/api"
import { ApiProfile } from "@/lib/models"

export async function createProfile(input: {
  inviteCode: string
  displayName: string
  children: string[]
}) {
  const response = await api
    .post("profiles", {
      json: {
        data: {
          type: "profile",
          attributes: {
            inviteCode: input.inviteCode,
            displayName: input.displayName,
            kids: input.children,
          },
        },
      },
    })
    .json<ApiProfile>()

  return response
}

export async function updateProfile(
  profileId: string,
  input: { displayName: string; children: string[] },
) {
  const response = await api
    .patch(`profiles/${profileId}`, {
      json: {
        data: {
          type: "profile",
          id: profileId,
          attributes: {
            displayName: input.displayName,
            kids: input.children,
          },
        },
      },
    })
    .json<ApiProfile>()

  return response
}
