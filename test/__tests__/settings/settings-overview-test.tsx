import { router } from "expo-router"
import { Alert, Linking } from "react-native"

import Settings from "@/app/(app)/(tabs)/settings"
import * as Auth from "@/lib/auth"
import { authenticate } from "@/test/mocks/credentials"
import { render, screen, userEvent, waitFor, within } from "@/test/react"

beforeEach(async () => {
  await authenticate()
})

test("can navigate to profile settings", async () => {
  const user = userEvent.setup()
  await render(<Settings />)
  const accountSection = await screen.findByRole("list", {
    name: "settings.account",
  })

  const button = within(accountSection).getByRole("button", {
    name: "settings.profile_label",
  })
  expect(button).toBeOnTheScreen()

  await user.press(button)
  expect(router.navigate).toHaveBeenCalledWith("/(app)/(tabs)/settings/profile")
})

test("can navigate to language settings", async () => {
  const user = userEvent.setup()
  await render(<Settings />)
  const accountSection = await screen.findByRole("list", {
    name: "settings.account",
  })

  const button = within(accountSection).getByRole("button", {
    name: "settings.language_label",
  })
  expect(button).toBeOnTheScreen()

  await user.press(button)
  expect(router.navigate).toHaveBeenCalledWith(
    "/(app)/(tabs)/settings/language",
  )
})

test("can navigate to account settings", async () => {
  const user = userEvent.setup()
  await render(<Settings />)
  const accountSection = await screen.findByRole("list", {
    name: "settings.account",
  })

  const button = within(accountSection).getByRole("button", {
    name: "settings.account_label",
  })
  expect(button).toBeOnTheScreen()

  await user.press(button)
  expect(router.navigate).toHaveBeenCalledWith("/(app)/(tabs)/settings/account")
})

test("can sign out", async () => {
  const clearCredentialsSpy = jest.spyOn(Auth, "clearCredentials")
  const alertSpy = jest
    .spyOn(Alert, "alert")
    .mockImplementation((_title, _description, actions) => {
      const signOutAction = actions?.find(
        (a) => a.text === "settings.sign_out_action",
      )
      // simulate confirming sign out
      signOutAction?.onPress?.()
    })

  const user = userEvent.setup()
  await render(<Settings />)
  const accountSection = await screen.findByRole("list", {
    name: "settings.account",
  })

  const button = within(accountSection).getByRole("button", {
    name: "settings.sign_out_action",
  })
  expect(button).toBeOnTheScreen()

  await user.press(button)
  await waitFor(() => {
    expect(alertSpy).toHaveBeenCalledWith(
      "settings.sign_out_title",
      expect.anything(),
      expect.anything(),
    )
  })

  await waitFor(() => {
    expect(clearCredentialsSpy).toHaveBeenCalled()
    expect(router.navigate).toHaveBeenCalledWith("/(sign-in)")
  })
})

test("can contact", async () => {
  const openURLSpy = jest.spyOn(Linking, "openURL")
  const user = userEvent.setup()
  await render(<Settings />)
  const aboutSection = await screen.findByRole("list", {
    name: "settings.about",
  })

  const button = within(aboutSection).getByRole("button", {
    name: "settings.contact",
  })
  expect(button).toBeOnTheScreen()

  await user.press(button)
  await waitFor(() => {
    expect(openURLSpy).toHaveBeenCalledWith("mailto:kontakt@kiddo.place")
  })
})
