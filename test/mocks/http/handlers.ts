import { http, HttpResponse, type JsonBodyType, type StrictRequest } from "msw"

import {
  activityFactory,
  friendRequestFactory,
  friendshipFactory,
  placeFactory,
  profileFactory,
  pushRegFactory,
  remoteConfigFactory,
  userFactory,
} from "@/test/factories"
import { activityEventFactory } from "@/test/factories/activity-event"

import { apiBody, apiDoc } from "./json-api"

export function apiUrl(path: string) {
  const url = new URL(path, "http://api.mock")
  return url.href
}

type HandlerUrl = string | { path: string; query: Record<string, string> }

function handleUrl(handlerUrl: HandlerUrl) {
  if (typeof handlerUrl === "string") return apiUrl(handlerUrl)

  return ({ request }: { request: StrictRequest<JsonBodyType> }) => {
    const url = new URL(request.url)

    const queryMatches = Object.entries(handlerUrl.query)
      .map(([key, value]) => {
        return url.searchParams.get(key) === value
      })
      .every((match) => match === true)

    return (
      request.url.startsWith(apiUrl(handlerUrl.path)) &&
      url.pathname === handlerUrl.path &&
      queryMatches
    )
  }
}

export const createJsonApiHandler = {
  get(url: HandlerUrl, json: JsonBodyType) {
    return http.get(handleUrl(url), ({ request }) => {
      const url = new URL(request.url)
      const includeParam = url.searchParams.get("include")
      const includeNames = includeParam?.split(",") ?? []
      const serializedJsonApi = apiDoc(json, includeNames)
      return HttpResponse.json(serializedJsonApi)
    })
  },

  patch(url: HandlerUrl, bodyFn: (body: JsonBodyType) => JsonBodyType) {
    return http.patch(handleUrl(url), async ({ request }) => {
      const url = new URL(request.url)
      const includeParam = url.searchParams.get("include")
      const includeNames = includeParam?.split(",") ?? []
      const body = apiBody(await request.json())
      const json = bodyFn(body)
      const serializedJsonApi = apiDoc(json, includeNames)
      return HttpResponse.json(serializedJsonApi)
    })
  },

  post(url: HandlerUrl, bodyFn: (body: JsonBodyType) => JsonBodyType) {
    return http.post(handleUrl(url), async ({ request }) => {
      const url = new URL(request.url)
      const includeParam = url.searchParams.get("include")
      const includeNames = includeParam?.split(",") ?? []
      const body = apiBody(await request.json())
      const json = bodyFn(body) as any

      if (json.fail) {
        return HttpResponse.json(json.fail.error, { status: json.fail.status })
      }

      const serializedJsonApi = apiDoc(json, includeNames)
      return HttpResponse.json(serializedJsonApi)
    })
  },

  delete(url: HandlerUrl, bodyFn: (body: JsonBodyType) => JsonBodyType) {
    return http.delete(handleUrl(url), async ({ request }) => {
      const url = new URL(request.url)
      const includeParam = url.searchParams.get("include")
      const includeNames = includeParam?.split(",") ?? []
      const body = apiBody(await request.json().catch(() => ({})))
      const json = bodyFn(body) as any

      if (json.fail) {
        return HttpResponse.json(json.fail.error, { status: json.fail.status })
      }

      const serializedJsonApi = apiDoc(json, includeNames)
      return HttpResponse.json(serializedJsonApi)
    })
  },
}

export const handlers = [
  createJsonApiHandler.get("/v1/users/me", userFactory.onboarded().build()),
  createJsonApiHandler.patch("/v1/users/me", (body) =>
    userFactory
      .onboarded()
      .params(body as any)
      .build(),
  ),
  createJsonApiHandler.delete("/v1/users/me", (body) =>
    userFactory.params(body as any).build(),
  ),

  createJsonApiHandler.get("/v1/activities", []),
  createJsonApiHandler.get("/v1/activities/:id", activityFactory.build()),
  createJsonApiHandler.post("/v1/activities", (body) =>
    activityFactory.params(body as any).build(),
  ),

  createJsonApiHandler.get("/v1/places", placeFactory.buildList(5)),

  createJsonApiHandler.get("/v1/friendships", []),
  createJsonApiHandler.delete("/v1/friendships/:id", (body) =>
    friendshipFactory.build(body as any),
  ),

  createJsonApiHandler.get("/v1/friend_requests", []),
  createJsonApiHandler.post("/v1/friend_requests", (body) =>
    friendRequestFactory.params(body as any).build(),
  ),
  createJsonApiHandler.patch("/v1/friend_requests/:id/accept", (body) =>
    friendRequestFactory
      .params({ ...(body as any), status: "accepted" })
      .build(),
  ),
  createJsonApiHandler.patch("/v1/friend_requests/:id/ignore", (body) =>
    friendRequestFactory.params(body as any).build(),
  ),

  createJsonApiHandler.post("/v1/activity_events", (body) =>
    activityEventFactory.params(body as any).build(),
  ),

  createJsonApiHandler.post("/v1/push_registrations", (body) =>
    pushRegFactory.params(body as any).build(),
  ),
  createJsonApiHandler.delete("/v1/push_registrations/:id", (body) =>
    pushRegFactory.params(body as any).build(),
  ),

  createJsonApiHandler.get(
    "/v1/remote_config/mapbox-api-token",
    remoteConfigFactory
      .params({ key: "mapbox-api-token", value: "mapbox-api-token" })
      .build(),
  ),

  createJsonApiHandler.post("/v1/profiles", (body) => {
    const { inviteCode, ...rest } = body as any

    if (inviteCode !== "MOCKCODE") {
      return {
        fail: {
          status: 400, // TODO verify correct error response
          error: {
            code: "forbidden",
            error_description: "Wrong invite code",
          },
        },
      }
    }

    return profileFactory.params(rest as any).build()
  }),
  createJsonApiHandler.patch("/v1/profiles/:id", (body) =>
    profileFactory.params(body as any).build(),
  ),

  http.post(apiUrl("/v1/invite_codes/validate"), async ({ request }) => {
    const body = (await request.json()) as any

    return HttpResponse.json({
      valid: body?.data.invite_code === "MOCKCODE",
    })
  }),

  http.post(apiUrl("/auth/token"), async ({ request }) => {
    const body = await request.formData()

    if (
      body.getAll("grant_type")[0] ===
        "urn:ietf:params:oauth:grant-type:token-exchange" &&
      body.getAll("subject_token_type")[0] ===
        "urn:ietf:params:oauth:token-type:id_token"
    ) {
      if (body.getAll("nonce")[0] !== "digest") {
        throw new Error(
          '/auth/token received incorrect nonce. In testing, it should be "digest"',
        )
      }

      const idToken = body.getAll("subject_token")[0]
      if (idToken !== "google-id-token" && idToken !== "apple-id-token") {
        throw new Error(
          '/auth/token received incorrect id token. In testing, it should be "google-id-token" or "apple-id-token"',
        )
      }

      return HttpResponse.json({
        access_token: "new-access-token",
        refresh_token: "new-refresh_token",
        expires_in: 3600,
        refresh_token_expires_in: 60000,
        token_type: "Bearer",
      })
    }

    if (
      body.getAll("grant_type")[0] ===
      "https://api.kiddo.place/auth/grant-type/otp-verification"
    ) {
      if (body.getAll("verification_id")[0] !== "mock-verification-id") {
        throw new Error(
          '/auth/token received incorrect verification_id. In testing, it should be "mock-verification-id"',
        )
      }

      if (body.getAll("code")[0] !== "123456") {
        throw new Error(
          '/auth/token received incorrect code. In testing, it should be "123456"',
        )
      }

      return HttpResponse.json({
        access_token: "new-access-token",
        refresh_token: "new-refresh_token",
        expires_in: 3600,
        refresh_token_expires_in: 60000,
        token_type: "Bearer",
      })
    }

    console.log("/auth/token body:", body)
    throw new Error(
      "/auth/token mock api handler has unimplemented behavior for given body",
    )
  }),

  http.post(apiUrl("/auth/revoke"), async ({ request }) => {
    const body = await request.formData()

    if (body.getAll("token_type_hint")[0] !== "refresh_token") {
      throw new Error(
        '/auth/token received incorrect token_type_hint. In testing, it should be "refresh_token"',
      )
    }

    if (body.getAll("token")[0] !== "refresh-token") {
      throw new Error(
        '/auth/token received incorrect token. In testing, it should be "refresh-token"',
      )
    }

    return HttpResponse.text("")
  }),

  http.post(apiUrl("/auth/verifications"), async ({ request }) => {
    const body = (await request.json()) as any

    if (body?.recipient !== "+491234567890") {
      console.log("/auth/verifications body:", body)
      // assertion. A test should always submit this phone number. if there's a bug, it will fail.
      throw new Error(
        "/auth/verifications mock api handler must receive +491234567890 as body",
      )
    }

    return HttpResponse.json({
      data: {
        id: "mock-verification-id",
        status: "pending",
        expires_at: new Date().toISOString(),
      },
    })
  }),
]
