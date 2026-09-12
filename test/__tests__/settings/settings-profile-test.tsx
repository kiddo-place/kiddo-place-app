import { router } from "expo-router"

import Profile from "@/app/(app)/(tabs)/settings/profile"
import * as DataProfile from "@/data/profile"
import { queryClient } from "@/query"
import { userFactory } from "@/test/factories"
import { authenticate } from "@/test/mocks/credentials"
import { apiMock } from "@/test/mocks/http/server"
import { render, screen, userEvent, waitFor } from "@/test/react"

const currentUser = userFactory
  .onboarded({ displayName: "It me", kids: ["Kid A", "Kid B"] })
  .build()

beforeEach(async () => {
  await authenticate()
  apiMock.get("/v1/users/me", currentUser)
  queryClient.setQueryData(["session"], {
    isAuthenticated: true,
    user: currentUser,
  })
})

describe("display name", () => {
  test("prefills the user's display name", async () => {
    await render(<Profile />)

    const input = await screen.findByLabelText("profile.display_name_label")
    expect(input).toBeOnTheScreen()
    expect(input).toHaveDisplayValue("It me")
  })

  test("can change and submit the display name", async () => {
    const updateProfileSpy = jest.spyOn(DataProfile, "updateProfile")
    const user = userEvent.setup()
    await render(<Profile />)

    const input = await screen.findByLabelText("profile.display_name_label")
    await user.clear(input)
    await user.type(input, "Ich bins")

    const submit = screen.getByRole("button", { name: "profile.save_action" })
    expect(submit).toBeEnabled()
    await user.press(submit)

    await waitFor(() => {
      expect(updateProfileSpy).toHaveBeenCalledWith(currentUser.profile!.id, {
        displayName: "Ich bins",
        kids: ["Kid A", "Kid B"],
      })
      expect(router.back).toHaveBeenCalled()
    })
  })

  test("cannot submit without a display name", async () => {
    const user = userEvent.setup()
    await render(<Profile />)

    const input = await screen.findByLabelText("profile.display_name_label")
    await user.clear(input)
    await user.type(input, "  ")

    const submit = screen.getByRole("button", { name: "profile.save_action" })
    expect(submit).toBeDisabled()
  })
})

describe("kids", () => {
  test("prefills the user's kids", async () => {
    await render(<Profile />)

    const inputs = await screen.findAllByLabelText("profile.child_name_label")
    expect(inputs).toHaveLength(2)
    expect(inputs[0]).toHaveDisplayValue("Kid A")
    expect(inputs[1]).toHaveDisplayValue("Kid B")
  })

  test("can change and submit kidse", async () => {
    const updateProfileSpy = jest.spyOn(DataProfile, "updateProfile")
    const user = userEvent.setup()
    await render(<Profile />)

    let inputs = await screen.findAllByLabelText("profile.child_name_label")
    await user.clear(inputs[1])
    await user.type(inputs[1], "Kind A")

    const removeButtons = screen.getAllByLabelText("profile.remove_child_label")
    await user.press(removeButtons[0])

    inputs = screen.getAllByLabelText("profile.child_name_label")
    expect(inputs).toHaveLength(1)

    await user.press(
      screen.getByRole("button", { name: "profile.add_child_action" }),
    )
    inputs = screen.getAllByLabelText("profile.child_name_label")
    expect(inputs).toHaveLength(2)
    await user.type(inputs[1], "Kiddo")

    const submit = screen.getByRole("button", { name: "profile.save_action" })
    expect(submit).toBeEnabled()
    await user.press(submit)

    await waitFor(() => {
      expect(updateProfileSpy).toHaveBeenCalledWith(currentUser.profile!.id, {
        displayName: "It me",
        kids: ["Kind A", "Kiddo"],
      })
      expect(router.back).toHaveBeenCalled()
    })
  })
})
