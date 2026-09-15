import { router } from "expo-router"

import DeleteAccount from "@/app/(app)/(tabs)/settings/delete-account"
import * as DataUser from "@/data/user"
import * as Auth from "@/lib/auth"
import { queryClient } from "@/query"
import { userFactory } from "@/test/factories"
import { authenticate } from "@/test/mocks/credentials"
import { apiMock } from "@/test/mocks/http/server"
import { render, screen, userEvent, waitFor } from "@/test/react"

const currentUser = userFactory.onboarded({ displayName: "It me" }).build()

beforeEach(async () => {
  await authenticate()
  apiMock.get("/v1/users/me", currentUser)
  queryClient.setQueryData(["session"], {
    isAuthenticated: true,
    user: currentUser,
  })
})

test("initially disables the delete button", async () => {
  await render(<DeleteAccount />)

  const button = await screen.findByRole("button", {
    name: "settings.delete_account_confirm_action",
  })
  expect(button).toBeOnTheScreen()
  expect(button).toBeDisabled()
})

test("can abort", async () => {
  const user = userEvent.setup()
  await render(<DeleteAccount />)

  const backButton = await screen.findByRole("button", {
    name: "settings.delete_account_back_action",
  })
  expect(backButton).toBeOnTheScreen()

  await user.press(backButton)

  await waitFor(() => {
    expect(router.back).toHaveBeenCalled()
  })
})

describe("delete confirmation", () => {
  test("has an input to confirm", async () => {
    await render(<DeleteAccount />)

    expect(
      await screen.findByLabelText(
        "settings.delete_account_confirmation_label",
      ),
    ).toBeOnTheScreen()
  })

  test("keeps delete button disabled with wrong confirmation", async () => {
    const user = userEvent.setup()
    await render(<DeleteAccount />)

    const input = await screen.findByLabelText(
      "settings.delete_account_confirmation_label",
    )
    await user.type(input, " DELELELEPE")

    const button = screen.getByRole("button", {
      name: "settings.delete_account_confirm_action",
    })
    expect(button).toBeDisabled()
  })

  test("enables button with german confirmation", async () => {
    const user = userEvent.setup()
    await render(<DeleteAccount />)

    const input = await screen.findByLabelText(
      "settings.delete_account_confirmation_label",
    )
    await user.type(input, "LÖSCHEN")

    const button = screen.getByRole("button", {
      name: "settings.delete_account_confirm_action",
    })
    expect(button).toBeEnabled()
  })

  test("enables button with german confirmation", async () => {
    const user = userEvent.setup()
    await render(<DeleteAccount />)

    const input = await screen.findByLabelText(
      "settings.delete_account_confirmation_label",
    )
    await user.type(input, "DELETE")

    const button = screen.getByRole("button", {
      name: "settings.delete_account_confirm_action",
    })
    expect(button).toBeEnabled()
  })

  test("trims whitespaces and is case insensitive", async () => {
    const user = userEvent.setup()
    await render(<DeleteAccount />)

    const input = await screen.findByLabelText(
      "settings.delete_account_confirmation_label",
    )
    await user.type(input, " delEtE  ")

    const button = screen.getByRole("button", {
      name: "settings.delete_account_confirm_action",
    })
    expect(button).toBeEnabled()
  })

  test("submits deletion with valid confirmation", async () => {
    const deleteUserSpy = jest.spyOn(DataUser, "deleteUser")
    const clearCredentialsSpy = jest.spyOn(Auth, "clearCredentials")

    const user = userEvent.setup()
    await render(<DeleteAccount />)

    const input = await screen.findByLabelText(
      "settings.delete_account_confirmation_label",
    )
    await user.type(input, "DELETE")

    const button = screen.getByRole("button", {
      name: "settings.delete_account_confirm_action",
    })
    await user.press(button)

    await waitFor(() => {
      expect(deleteUserSpy).toHaveBeenCalled()
      expect(clearCredentialsSpy).toHaveBeenCalled()
      expect(router.navigate).toHaveBeenCalledWith("/(sign-in)")
    })
  })
})
