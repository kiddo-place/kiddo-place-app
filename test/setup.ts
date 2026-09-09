process.env.EXPO_PUBLIC_API_URL = "http://api.mock"

import { getLocales, Locale } from "expo-localization"
import { AppState } from "react-native"

import { clearCredentials } from "@/lib/auth"
import { queryClient } from "@/query"

import { server } from "./mocks/server"

beforeAll(async () => {
  server.listen({ onUnhandledRequest: "error" })
  await clearCredentials()
})

beforeEach(() => {
  jest.mocked(getLocales).mockReturnValue([{ languageCode: "en" } as Locale])
  jest.spyOn(AppState, "addEventListener").mockImplementation(() => ({
    remove: jest.fn(),
  }))

  queryClient.clear()
})

afterEach(async () => {
  server.resetHandlers()
  await clearCredentials()
})

afterAll(() => {
  server.close()
})
