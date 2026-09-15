import * as SplashScreen from "expo-splash-screen"
import * as Updates from "expo-updates"

import * as DataPush from "@/data/push"
import { clearCredentials } from "@/lib/auth"
import { queryClient } from "@/query"

jest.mock("expo-splash-screen", () => ({
  hideAsync: jest.fn(),
  preventAutoHideAsync: jest.fn(),
}))

jest.mock("expo-updates", () => ({
  checkForUpdateAsync: jest.fn(),
  isEnabled: true,
}))

import { RootNavigator } from "@/app/_layout"
import { userFactory } from "@/test/factories"
import { authenticate } from "@/test/mocks/credentials"
import { render, screen, waitFor } from "@/test/react"

import { apiMock } from "../mocks/http/server"

beforeEach(async () => {
  jest.mocked(Updates.checkForUpdateAsync).mockResolvedValue({
    isAvailable: false,
  } as any)
})

test("hides the splash screen when navigation is ready", async () => {
  await render(<RootNavigator />)
  await screen.findByTestId("screen-(sign-in)")
  await waitFor(() => {
    expect(SplashScreen.hideAsync).toHaveBeenCalled()
  })
})

test("checks for updates on mount", async () => {
  await render(<RootNavigator />)
  await screen.findByTestId("screen-(sign-in)")
  await waitFor(() => {
    expect(Updates.checkForUpdateAsync).toHaveBeenCalled()
  })
})

describe("logged out", () => {
  test("renders the sign-in screen", async () => {
    await render(<RootNavigator />)
    expect(await screen.findByTestId("screen-(sign-in)")).toBeOnTheScreen()
  })
})

describe("without a profile", () => {
  beforeEach(async () => {
    await authenticate()
    apiMock.get("/v1/users/me", userFactory.unregistered().build())
  })

  test("renders the onboarding screen", async () => {
    await render(<RootNavigator />)
    expect(await screen.findByTestId("screen-(onboarding)")).toBeOnTheScreen()
  })
})

describe("with a profile", () => {
  beforeEach(async () => {
    await authenticate()
    apiMock.get("/v1/users/me", userFactory.onboarded().build())
  })

  test("renders the app screen", async () => {
    await render(<RootNavigator />)
    expect(await screen.findByTestId("screen-(app)")).toBeOnTheScreen()
  })

  test("registers for push notifications", async () => {
    const registerSpy = jest.spyOn(DataPush, "registerPushRegistration")
    await render(<RootNavigator />)
    await waitFor(() => {
      // would be neat if we had some other indication that it was successfully
      // registered, but this is also something that shouldn't show user feedback.
      // maybe logs or sth? would be useful.
      expect(registerSpy).toHaveBeenCalledWith({
        installationId: "mock-installation-id",
        platform: "ios",
      })
    })
  })

  test("switches to sign in after the session becomes unauthenticated", async () => {
    await render(<RootNavigator />)
    expect(await screen.findByTestId("screen-(app)")).toBeOnTheScreen()

    await clearCredentials()
    await queryClient.refetchQueries({ queryKey: ["session"] })

    expect(await screen.findByTestId("screen-(sign-in)")).toBeOnTheScreen()
  })
})
