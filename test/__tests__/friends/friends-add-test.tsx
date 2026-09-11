import { router } from "expo-router"
import { Alert } from "react-native"

import AddFriend from "@/app/(app)/(tabs)/friends/add"
import * as DataFriendRequests from "@/data/friendRequests"
import { userFactory } from "@/test/factories"
import { authenticate } from "@/test/mocks/credentials"
import { apiMock } from "@/test/mocks/http/server"
import { render, screen, userEvent, waitFor } from "@/test/react"

const currentUser = userFactory.onboarded({ displayName: "It me" }).build()

beforeEach(async () => {
  await authenticate()
  apiMock.get("/v1/users/me", currentUser)
})

test("has an input to enter a friend code", async () => {
  await render(<AddFriend />)
  expect(
    await screen.findByLabelText("friends.friend_code_input_label"),
  ).toBeOnTheScreen()
})

test("cannot submit without entering anything", async () => {
  const user = userEvent.setup()
  await render(<AddFriend />)
  expect(
    await screen.findByRole("button", { name: "friends.send_request_action" }),
  ).toBeDisabled()

  const input = await screen.findByLabelText("friends.friend_code_input_label")
  await user.type(input, "  ")

  expect(
    screen.getByRole("button", { name: "friends.send_request_action" }),
  ).toBeDisabled()
})

test("can enter a code and submit a request", async () => {
  const alertSpy = jest
    .spyOn(Alert, "alert")
    .mockImplementation((_title, _description, actions) => {
      const okAction = actions?.find((a) => a.text === "common.ok")
      // simulate approving success
      okAction?.onPress?.()
    })
  const sendSpy = jest.spyOn(DataFriendRequests, "sendFriendRequest")

  const user = userEvent.setup()
  await render(<AddFriend />)

  const input = await screen.findByLabelText("friends.friend_code_input_label")
  await user.type(input, " ABC123  ") // tests that whitespace is trimmed

  const submit = screen.getByRole("button", {
    name: "friends.send_request_action",
  })
  expect(submit).toBeEnabled()

  await user.press(submit)

  expect(
    screen.queryByLabelText("friends.friend_code_input_label"),
  ).not.toBeOnTheScreen()

  await waitFor(() => {
    expect(sendSpy).toHaveBeenCalledWith("ABC123")
  })

  await waitFor(() => {
    expect(alertSpy).toHaveBeenCalledWith(
      "friends.request_sent_title",
      expect.anything(),
      expect.anything(),
    )
  })

  await waitFor(() => {
    expect(router.back).toHaveBeenCalled()
  })
})
