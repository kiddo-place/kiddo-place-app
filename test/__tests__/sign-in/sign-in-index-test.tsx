import * as AppleAuth from "expo-apple-authentication"
import { router } from "expo-router"
import * as GoogleAuth from "react-native-nitro-google-signin"

import SignIn from "@/app/(sign-in)"
import * as DataLogin from "@/data/login"
import { render, screen, userEvent, waitFor } from "@/test/react"

beforeEach(async () => {
  jest.mocked(AppleAuth.isAvailableAsync).mockResolvedValue(true)
  jest.mocked(AppleAuth.signInAsync).mockResolvedValue({
    identityToken: "apple-id-token",
    fullName: {
      givenName: "Apple",
      familyName: "User",
    },
  } as any)

  jest.mocked(GoogleAuth.GoogleOneTapSignIn.configure).mockReturnValue(void 0)
  jest
    .mocked(GoogleAuth.GoogleOneTapSignIn.checkPlayServices)
    .mockResolvedValue(void 0)
  jest.mocked(GoogleAuth.GoogleOneTapSignIn.signIn).mockResolvedValue({
    data: {
      idToken: "google-id-token",
      user: {
        name: "Google User",
      },
    },
  } as any)
  jest
    .mocked(GoogleAuth.isNoSavedCredentialFoundResponse)
    .mockReturnValue(false)
  jest.mocked(GoogleAuth.isSuccessResponse).mockReturnValue(true)
})

async function settle() {
  // appears async, wait test for render to be settled
  await screen.findByText("auth.apple_sign_in")
}

describe("apple sign in", () => {
  test("shows an apple sign in button", async () => {
    await render(<SignIn />)
    await settle()
    expect(await screen.findByText("auth.apple_sign_in")).toBeOnTheScreen()
  })

  test("signs in with apple on click", async () => {
    const exchangeSpy = jest.spyOn(DataLogin, "exchangeIdentityToken")
    const user = userEvent.setup()
    await render(<SignIn />)
    await settle()

    await user.press(await screen.findByText("auth.apple_sign_in"))
    await waitFor(() => {
      expect(router.navigate).toHaveBeenCalledWith("/")
    })
    expect(exchangeSpy).toHaveBeenCalledWith(
      "apple-id-token",
      "digest",
      "Apple User",
    )

    expect(
      await screen.findByRole("button", {
        name: "auth.apple_sign_in",
        disabled: false,
      }),
    ).toBeOnTheScreen()
  })
})

describe("google sign in", () => {
  test("shows a google sign in button", async () => {
    await render(<SignIn />)
    await settle()
    expect(await screen.findByText("auth.google_sign_in")).toBeOnTheScreen()
  })

  test("signs in with google on click", async () => {
    const exchangeSpy = jest.spyOn(DataLogin, "exchangeIdentityToken")
    const user = userEvent.setup()
    await render(<SignIn />)
    await settle()

    await user.press(await screen.findByText("auth.google_sign_in"))
    await waitFor(() => {
      expect(router.navigate).toHaveBeenCalledWith("/")
    })
    expect(exchangeSpy).toHaveBeenCalledWith(
      "google-id-token",
      "digest",
      "Google User",
    )

    expect(
      await screen.findByRole("button", {
        name: "auth.google_sign_in",
        disabled: false,
      }),
    ).toBeOnTheScreen()
  })
})

describe("phone sign in", () => {
  test("shows a phone sign in button", async () => {
    await render(<SignIn />)
    await settle()
    expect(await screen.findByText("auth.phone_sign_in")).toBeOnTheScreen()
  })

  test("navigates to the phone screen", async () => {
    const user = userEvent.setup()
    await render(<SignIn />)
    await settle()

    await user.press(await screen.findByText("auth.phone_sign_in"))
    await waitFor(() => {
      expect(router.navigate).toHaveBeenCalledWith("/(sign-in)/phone")
    })
  })
})
