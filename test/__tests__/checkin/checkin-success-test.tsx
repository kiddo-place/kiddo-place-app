import { router } from "expo-router"

import CheckInSuccess from "@/app/(app)/check-in/success"
import { userFactory } from "@/test/factories"
import { authenticate } from "@/test/mocks/credentials"
import { apiMock } from "@/test/mocks/http/server"
import { render, screen, userEvent, waitFor } from "@/test/react"

const currentUser = userFactory.onboarded({ displayName: "It me" }).build()

beforeEach(async () => {
  await authenticate()
  apiMock.get("/v1/users/me", currentUser)
})

test("shows a success message", async () => {
  await render(<CheckInSuccess />)
  expect(await screen.findByText("check_in.success_title")).toBeOnTheScreen()
})

test("can continue to the feed", async () => {
  const user = await userEvent.setup()
  await render(<CheckInSuccess />)

  const continueButton = await screen.findByLabelText(
    "check_in.back_to_feed_action",
  )
  expect(continueButton).toBeOnTheScreen()
  await user.press(continueButton)

  await waitFor(() => {
    expect(router.navigate).toHaveBeenCalledWith("/(app)/(tabs)/feed")
  })
})
