import { router } from "expo-router"
import { Alert } from "react-native"

import InviteCode from "@/app/(onboarding)/invite-code"
import { authenticate } from "@/test/mocks/credentials"
import { render, screen, userEvent, waitFor } from "@/test/react"

beforeEach(async () => {
  await authenticate()
})

test("submits an invite code", async () => {
  const user = userEvent.setup()
  await render(<InviteCode />)

  await user.type(
    await screen.findByLabelText("onboarding.invite_code_label"),
    "MOCKCODE",
  )
  expect(
    await screen.findByLabelText("onboarding.continue_action"),
  ).toBeEnabled()

  user.press(await screen.findByLabelText("onboarding.continue_action"))

  await waitFor(() => {
    expect(router.navigate).toHaveBeenCalledWith({
      pathname: "/(onboarding)/profile",
      params: { inviteCode: "MOCKCODE" },
    })
  })
})

test("uppercases the invite code on submit", async () => {
  const user = userEvent.setup()
  await render(<InviteCode />)

  await user.type(
    await screen.findByLabelText("onboarding.invite_code_label"),
    "mockCode",
  )
  expect(
    await screen.findByLabelText("onboarding.continue_action"),
  ).toBeEnabled()

  user.press(await screen.findByLabelText("onboarding.continue_action"))

  await waitFor(() => {
    expect(router.navigate).toHaveBeenCalledWith({
      pathname: "/(onboarding)/profile",
      params: { inviteCode: "MOCKCODE" },
    })
  })
})

test("alerts on invalid invite code", async () => {
  const alertSpy = jest.spyOn(Alert, "alert")
  const user = userEvent.setup()
  await render(<InviteCode />)

  await user.type(
    await screen.findByLabelText("onboarding.invite_code_label"),
    "wrongcode",
  )
  expect(
    await screen.findByLabelText("onboarding.continue_action"),
  ).toBeEnabled()

  user.press(await screen.findByLabelText("onboarding.continue_action"))

  await waitFor(() => {
    expect(alertSpy).toHaveBeenCalledWith(
      "errors.invite_code_validation_failed",
      "errors.invite_code_validation_failed",
    )
  })
})
