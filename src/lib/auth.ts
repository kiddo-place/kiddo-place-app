import { camelCase } from "change-case/keys"
import * as SecureStore from "expo-secure-store"
import ky from "ky"

import i18n from "@/i18n"

export const apiBaseUrl = (
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000"
)
  .replace(/\/+$/, "")
  .replace(/\/v1$/, "")

const credentialsStorageKey = "auth.credentials"
const refreshThresholdMs = 5 * 60_000

type TokenResponse = {
  accessToken: string
  refreshToken: string
  expiresIn: number
  refreshTokenExpiresIn: number
  tokenType: "Bearer"
}

type StoredCredentials = {
  accessToken: string
  refreshToken: string
  accessTokenExpiresAt: number
  refreshTokenExpiresAt: number
}

export const authClient = ky.create({
  baseUrl: `${apiBaseUrl}/`,
  headers: {
    "content-type": "application/x-www-form-urlencoded",
    accept: "application/json",
  },
  parseJson: (text) => {
    const json = JSON.parse(text)

    const camelCased = camelCase(json, Number.POSITIVE_INFINITY)

    return camelCased
  },
})

let cachedCredentials: StoredCredentials | null | undefined
let credentialsRead: Promise<StoredCredentials | null> | null = null
let refreshPromise: Promise<string> | null = null

export async function hasCredentials() {
  return Boolean(await readCredentials())
}

export async function getAccessToken() {
  const credentials = await readCredentials()
  if (!credentials) return null

  if (credentials.accessTokenExpiresAt > Date.now() + refreshThresholdMs) {
    return credentials.accessToken
  }

  return refreshAccessToken(credentials)
}

export function formatAuthError(error: unknown) {
  if (error && typeof error === "object" && "data" in error) {
    const data = error.data
    if (
      data &&
      typeof data === "object" &&
      "errorDescription" in data &&
      typeof data.errorDescription === "string"
    ) {
      return data.errorDescription
    }

    if (
      data &&
      typeof data === "object" &&
      "errors" in data &&
      Array.isArray(data.errors)
    ) {
      const detail = data.errors.find(
        (entry) =>
          entry &&
          typeof entry === "object" &&
          "detail" in entry &&
          typeof entry.detail === "string",
      )?.detail
      if (detail) return detail
    }
  }

  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message
  }
  return i18n.t("errors.generic")
}

export async function requestToken(params: Record<string, string>) {
  return authClient
    .post("auth/token", {
      body: new URLSearchParams(params),
    })
    .json<TokenResponse>()
}

async function refreshAccessToken(credentials: StoredCredentials) {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    try {
      const response = await requestToken({
        grant_type: "refresh_token",
        refresh_token: credentials.refreshToken,
      })
      await storeTokenResponse(response)
      return response.accessToken
    } catch (error) {
      await clearCredentials()
      throw error
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export async function storeTokenResponse(response: TokenResponse) {
  const nextCredentials: StoredCredentials = {
    accessToken: response.accessToken,
    refreshToken: response.refreshToken,
    accessTokenExpiresAt: Date.now() + response.expiresIn * 1_000,
    refreshTokenExpiresAt: Date.now() + response.refreshTokenExpiresIn * 1_000,
  }

  await SecureStore.setItemAsync(
    credentialsStorageKey,
    JSON.stringify(nextCredentials),
  )
  cachedCredentials = nextCredentials
}

export async function readCredentials() {
  if (cachedCredentials !== undefined) return cachedCredentials
  if (credentialsRead) return credentialsRead

  credentialsRead = SecureStore.getItemAsync(credentialsStorageKey)
    .then((value) => {
      cachedCredentials = parseCredentials(value)
      return cachedCredentials
    })
    .finally(() => {
      credentialsRead = null
    })

  return credentialsRead
}

export async function clearCredentials() {
  cachedCredentials = null
  await SecureStore.deleteItemAsync(credentialsStorageKey)
}

function parseCredentials(value: string | null): StoredCredentials | null {
  if (!value) return null

  try {
    const parsed = JSON.parse(value) as Partial<StoredCredentials>
    if (
      typeof parsed.accessToken === "string" &&
      typeof parsed.refreshToken === "string" &&
      typeof parsed.accessTokenExpiresAt === "number" &&
      typeof parsed.refreshTokenExpiresAt === "number"
    ) {
      return parsed as StoredCredentials
    }
  } catch {
    return null
  }

  return null
}
