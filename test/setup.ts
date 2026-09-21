import { getLocales, Locale } from "expo-localization"
import { AppState } from "react-native"

import { clearCredentials } from "@/lib/auth"
import { queryClient } from "@/query"

import { server } from "./mocks/http/server"

jest.mock("@react-native/virtualized-lists/Lists/VirtualizedList", () =>
  require("./mocks/virtualized-list"),
)

const reanimated = require("react-native-reanimated")
reanimated.createAnimatedComponent = reanimated.default.createAnimatedComponent
reanimated.setUpTests()

jest.mock("react-native-worklets", () =>
  require("react-native-worklets/src/mock"),
)

beforeAll(async () => {
  server.listen({ onUnhandledRequest: "error" })
  await clearCredentials()
})

beforeEach(async () => {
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
