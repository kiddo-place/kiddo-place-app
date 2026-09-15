import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query"

import { changeAppLocale, getDeviceLocale, normalizeLocale } from "@/i18n"
import { api } from "@/lib/api"
import {
  authClient,
  clearCredentials,
  hasCredentials,
  readCredentials,
} from "@/lib/auth"

import { CurrentUser, updateUserLocale } from "./user"

const sessionQueryOptions = () =>
  queryOptions({
    queryKey: ["session"],
    queryFn: async () => {
      if (await hasCredentials()) {
        const currentUser = await getCurrentUser().catch(async (_error) => {
          // TODO check error code for whatever is returned when credentials are likely wrong.
          await clearCredentials()
          return null
        })

        if (currentUser) {
          await applyUserLocale(currentUser)
          return { isAuthenticated: true, user: currentUser } as const
        }
      }

      await applyDeviceLocale()
      return { isAuthenticated: false } as const
    },
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  })

async function getCurrentUser() {
  const response = await api
    .get("users/me", {
      searchParams: { include: "profile,friend_code" },
    })
    .json<CurrentUser>()

  return response
}

export function useSession() {
  return useQuery({
    ...sessionQueryOptions(),
    staleTime: Infinity,
  })
}

async function applyUserLocale(user: CurrentUser) {
  const locale = normalizeLocale(user.locale ?? getDeviceLocale())
  if (user.locale !== locale) {
    await updateUserLocale(user.id, locale).catch(() => undefined)
  }
  await changeAppLocale(locale)
}

async function applyDeviceLocale() {
  await changeAppLocale(getDeviceLocale())
}

export async function logoutSession() {
  const credentials = await readCredentials()

  try {
    if (credentials?.refreshToken) {
      await revokeToken(credentials.refreshToken, "refresh_token").catch(
        () => undefined,
      )
    }
  } finally {
    await clearCredentials()
  }
}

async function revokeToken(token: string, tokenTypeHint: string) {
  await authClient.post("auth/revoke", {
    body: new URLSearchParams({
      token,
      token_type_hint: tokenTypeHint,
    }),
  })
}
