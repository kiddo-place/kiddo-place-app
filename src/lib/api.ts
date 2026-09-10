import { camelCase, snakeCase } from "change-case/keys"
import { Jsona } from "jsona"
import ky from "ky"

import { getAccessToken } from "./auth"

const apiBaseUrl = (process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000")
  .replace(/\/+$/, "")
  .replace(/\/v1$/, "")

type JsonApiResponse = Exclude<Parameters<Jsona["deserialize"]>[0], string> & {
  included?: unknown[]
  meta?: Record<string, unknown>
  links?: Record<string, unknown>
}

type CreateClientOptions = {
  baseUrl?: string
  getAccessToken?: () => Promise<string | null>
}

const jsona = new Jsona()

export function createClient(options: CreateClientOptions = {}) {
  const baseUrl = normalizeBaseUrl(options.baseUrl ?? apiBaseUrl)

  return ky.create({
    prefix: `${baseUrl}/v1`,
    headers: {
      accept: "application/vnd.api+json",
      "content-type": "application/vnd.api+json",
    },
    parseJson: (text) => {
      const json = JSON.parse(text, (key, value) => {
        if (key.endsWith("_at")) {
          const date = new Date(value)
          const validDate = !Number.isNaN(date.getTime())
          if (validDate) return date
          return value
        }
        return value
      }) as JsonApiResponse

      // although jsona has an option to change the case back and forth,
      // i don't really trust it and it's weird.
      const camelCased = camelCase(
        json,
        Number.POSITIVE_INFINITY,
      ) as JsonApiResponse

      if (json.data) {
        const jsonApiDeserialized = jsona.deserialize(camelCased)
        return jsonApiDeserialized
      }

      return json
    },
    stringifyJson: (json) => {
      const snakeCased = snakeCase(json, Number.POSITIVE_INFINITY)
      const stringified = JSON.stringify(snakeCased)
      return stringified
    },
    hooks: {
      beforeRequest: [
        async ({ request }) => {
          const accessToken = await options.getAccessToken?.()
          if (accessToken) {
            request.headers.set("authorization", `Bearer ${accessToken}`)
          }
        },
      ],
    },
  })
}

export const api = createClient({ getAccessToken })

function normalizeBaseUrl(value: string) {
  return value.replace(/\/+$/, "").replace(/\/v1$/, "")
}
