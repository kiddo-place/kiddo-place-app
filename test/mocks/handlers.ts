import { http, HttpResponse } from "msw"

import { userDoc, userFactory } from "@/test/factories"

import { pushRegDoc, pushRegFactory } from "../factories/push-registration"
import { apiBody } from "./json-api"

export function apiUrl(path: string) {
  return new URL(path, "http://api.mock").href
}

export const handler = {
  // users
  "GET /v1/users/me": (user = userFactory.onboarded()) => {
    return http.get(apiUrl("/v1/users/me"), () => {
      return HttpResponse.json(userDoc(user.build()))
    })
  },
  "PATCH /v1/users/me": (user = userFactory) => {
    return http.patch(apiUrl("/v1/users/me"), async ({ request }) => {
      const body = apiBody(await request.json())
      return HttpResponse.json(userDoc(user.params(body as any).build()))
    })
  },

  // push registrations
  "POST /v1/push_registrations": (pushReg = pushRegFactory) => {
    return http.post(apiUrl("/v1/push_registrations"), async ({ request }) => {
      const body = apiBody(await request.json())

      if (body.installationId !== "mock-installation-id") {
        return new HttpResponse(
          "Mocked Push Registration call received invalid payload." +
            'It needs to be "mock-installation-id".' +
            "This check tests if push registration are successful.",
          { status: 400 },
        )
      }
      return HttpResponse.json(pushRegDoc(pushReg.params(body as any).build()))
    })
  },
}

export const handlers = Object.values(handler).map((fn) => fn())
