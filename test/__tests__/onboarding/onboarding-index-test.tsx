import { router } from "expo-router"

import Welcome from "@/app/(onboarding)"
import { authenticate } from "@/test/mocks/credentials"
import { render, screen, userEvent, waitFor } from "@/test/react"

beforeEach(async () => {
  await authenticate()
})

test("continues to the invite code screen", async () => {
  const user = userEvent.setup()
  await render(<Welcome />)

  user.press(await screen.findByText("onboarding.continue_action"))

  await waitFor(() => {
    expect(router.navigate).toHaveBeenCalledWith("/(onboarding)/invite-code")
  })
})
