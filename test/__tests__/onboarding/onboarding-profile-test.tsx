import { router, useLocalSearchParams } from "expo-router"
import { Alert } from "react-native"

import ProfileOnboarding from "@/app/(onboarding)/profile"
import { authenticate } from "@/test/mocks/credentials"
import { render, screen, userEvent, waitFor } from "@/test/react"

beforeEach(async () => {
  await authenticate()
})

beforeEach(async () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({ inviteCode: "MOCKCODE" })
})

test("submits complete profile data", async () => {
  const user = userEvent.setup()
  await render(<ProfileOnboarding />)

  await user.type(
    await screen.findByLabelText("profile.display_name_label"),
    "New User",
  )
  await user.type(
    (await screen.findAllByLabelText("profile.child_name_label"))[0],
    "Kid 0",
  )
  await user.press(await screen.findByText("profile.add_child_action"))
  await user.type(
    (await screen.findAllByLabelText("profile.child_name_label"))[1],
    "Kid 1",
  )

  user.press(await screen.findByLabelText("onboarding.finish_action"))

  await waitFor(() => {
    expect(router.navigate).toHaveBeenCalledWith("/(app)/(tabs)/feed")
  })
})

test("requires display name", async () => {
  await render(<ProfileOnboarding />)

  expect(
    await screen.findByLabelText("onboarding.finish_action"),
  ).toBeDisabled()
})

test("allows to continue without children", async () => {
  const user = userEvent.setup()
  await render(<ProfileOnboarding />)

  await user.type(
    await screen.findByLabelText("profile.display_name_label"),
    "New User",
  )

  expect(await screen.findByLabelText("onboarding.finish_action")).toBeEnabled()
})

describe("with an invalid invite code", () => {
  beforeEach(async () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ inviteCode: "WRONGCODE" })
  })

  test("shows an error", async () => {
    const alertSpy = jest.spyOn(Alert, "alert")
    const user = userEvent.setup()
    await render(<ProfileOnboarding />)

    await user.type(
      await screen.findByLabelText("profile.display_name_label"),
      "New User",
    )

    user.press(await screen.findByLabelText("onboarding.finish_action"))

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        "errors.profile_create_failed",
        expect.anything(),
      )
    })
  })
})
