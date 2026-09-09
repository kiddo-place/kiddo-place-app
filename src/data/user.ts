import { AppLocale } from "@/i18n"
import { api } from "@/lib/api"
import { ApiFriendCode, ApiProfile, ApiUser } from "@/lib/models"

export type CurrentUser = ApiUser & { profile?: ApiProfile } & {
  friendCode?: ApiFriendCode
}

export async function getCurrentUser() {
  const response = await api
    .get("users/me", {
      searchParams: { include: "profile,friend_code" },
    })
    .json<CurrentUser>()

  return response
}

export async function updateUserLocale(userId: string, locale: AppLocale) {
  const response = await api
    .patch("users/me", {
      json: {
        data: {
          type: "user",
          id: userId,
          attributes: { locale },
        },
      },
    })
    .json<ApiUser>()

  return response
}

export function deleteUser() {
  return api.delete("users/me")
}
