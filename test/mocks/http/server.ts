import { setupServer } from "msw/node"

import { createJsonApiHandler, handlers } from "./handlers"

export const server = setupServer(...handlers)

export const apiMock = {
  get(...params: Parameters<typeof createJsonApiHandler.get>) {
    server.use(createJsonApiHandler.get(...params))
  },
  post(...params: Parameters<typeof createJsonApiHandler.post>) {
    server.use(createJsonApiHandler.post(...params))
  },
  patch(...params: Parameters<typeof createJsonApiHandler.patch>) {
    server.use(createJsonApiHandler.patch(...params))
  },
  delete(...params: Parameters<typeof createJsonApiHandler.delete>) {
    server.use(createJsonApiHandler.delete(...params))
  },
}
