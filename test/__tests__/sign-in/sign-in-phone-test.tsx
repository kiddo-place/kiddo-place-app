import { router } from "expo-router"

import PhoneSignIn from "@/app/(sign-in)/phone"
import { render, screen, userEvent, waitFor } from "@/test/react"

beforeEach(() => {
  // freeze time to prevent the cooldown countdown from causing act warnings
  jest.useFakeTimers()
})

afterEach(() => {
  jest.useRealTimers()
})

test("initially shows a phone number input", async () => {
  await render(<PhoneSignIn />)
  expect(
    await screen.findByLabelText("auth.phone_number_label"),
  ).toBeOnTheScreen()
})

test("verifies with phone number and code", async () => {
  const user = userEvent.setup()
  await render(<PhoneSignIn />)

  await user.type(
    await screen.findByLabelText("auth.phone_number_label"),
    "+491234567890",
  )
  await user.press(await screen.findByText("auth.request_code"))

  expect(
    await screen.findByLabelText("auth.verification_code_label"),
  ).toBeOnTheScreen()

  await user.type(
    await screen.findByLabelText("auth.verification_code_label"),
    "123456",
  )
  await user.press(await screen.findByText("auth.verify_code"))

  await waitFor(() => {
    expect(router.navigate).toHaveBeenCalledWith("/")
  })
})
