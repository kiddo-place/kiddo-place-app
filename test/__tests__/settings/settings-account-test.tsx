import { router } from "expo-router"

import Account from "@/app/(app)/(tabs)/settings/account"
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

test("has a button to delete the account", async () => {
  const user = userEvent.setup()
  await render(<Account />)

  const button = await screen.findByRole("button", {
    name: "settings.account_delete_account",
  })
  expect(button).toBeOnTheScreen()

  await user.press(button)
  await waitFor(() => {
    expect(router.navigate).toHaveBeenCalledWith(
      "/(app)/(tabs)/settings/delete-account",
    )
  })
})
