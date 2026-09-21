import Language from "@/app/(app)/(tabs)/settings/language"
import * as DataUser from "@/data/user"
import * as i18n from "@/i18n"
import { queryClient } from "@/query"
import { userFactory } from "@/test/factories"
import { authenticate } from "@/test/mocks/credentials"
import { apiMock } from "@/test/mocks/http/server"
import { render, screen, userEvent, waitFor } from "@/test/react"

const currentUser = userFactory
  .onboarded({ displayName: "It me" })
  .params({ locale: "de" })
  .build()

beforeEach(async () => {
  await authenticate()
  apiMock.get("/v1/users/me", currentUser)
  queryClient.setQueryData(["session"], {
    isAuthenticated: true,
    user: currentUser,
  })
})

test("has a button for german language", async () => {
  await render(<Language />)
  expect(
    await screen.findByRole("radio", { name: "settings.language_german" }),
  ).toBeOnTheScreen()
})

test("has a button for english language", async () => {
  await render(<Language />)
  expect(
    await screen.findByRole("radio", { name: "settings.language_english" }),
  ).toBeOnTheScreen()
})

test("has a button for cimode", async () => {
  await render(<Language />)
  expect(
    await screen.findByRole("radio", { name: "i18n keys" }),
  ).toBeOnTheScreen()
})

test("preselects the user's current locale", async () => {
  await render(<Language />)
  expect(
    await screen.findByRole("radio", { name: "settings.language_german" }),
  ).toBeSelected()
  expect(
    await screen.findByRole("radio", { name: "settings.language_english" }),
  ).not.toBeSelected()
})

test("can change the language", async () => {
  const updateUserSpy = jest.spyOn(DataUser, "updateUserLocale")
  const changeAppLocaleSpy = jest.spyOn(i18n, "changeAppLocale")
  const user = userEvent.setup()
  await render(<Language />)

  await user.press(
    await screen.findByRole("radio", { name: "settings.language_english" }),
  )

  expect(
    screen.getByRole("radio", { name: "settings.language_english" }),
  ).toBeSelected()
  expect(
    screen.getByRole("radio", { name: "settings.language_german" }),
  ).not.toBeSelected()

  await waitFor(() => {
    expect(updateUserSpy).toHaveBeenCalledWith(currentUser.id, "en")
    expect(changeAppLocaleSpy).toHaveBeenCalledWith("en")
  })
})

test("can change to cimode without updating the user", async () => {
  const updateUserSpy = jest.spyOn(DataUser, "updateUserLocale")
  const changeAppLanguageSpy = jest.spyOn(i18n, "changeAppLanguage")
  const user = userEvent.setup()
  await render(<Language />)

  await user.press(await screen.findByRole("radio", { name: "i18n keys" }))

  expect(
    screen.getByRole("radio", { name: "settings.language_english" }),
  ).not.toBeSelected()
  expect(
    screen.getByRole("radio", { name: "settings.language_german" }),
  ).not.toBeSelected()
  expect(screen.getByRole("radio", { name: "i18n keys" })).toBeSelected()

  await waitFor(() => {
    expect(updateUserSpy).not.toHaveBeenCalled()
    expect(changeAppLanguageSpy).toHaveBeenCalledWith("cimode")
  })
})
