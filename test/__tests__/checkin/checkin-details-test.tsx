import { router, useLocalSearchParams } from "expo-router"

import CheckInDetails from "@/app/(app)/check-in/details"
import * as DataActivities from "@/data/activities"
import { queryClient } from "@/query"
import { placeFactory, userFactory } from "@/test/factories"
import { authenticate } from "@/test/mocks/credentials"
import { apiMock } from "@/test/mocks/http/server"
import { render, screen, userEvent, waitFor } from "@/test/react"

const currentUser = userFactory
  .onboarded({ displayName: "It me", kids: ["Kid A", "Kid B", "Kid C"] })
  .build()

const place = placeFactory.params({ name: "Fooplatz" }).build()

beforeEach(async () => {
  await authenticate()
  apiMock.get("/v1/users/me", currentUser)

  jest
    .mocked(useLocalSearchParams)
    .mockReturnValue({ place: JSON.stringify(place) })
})

describe("without any params", () => {
  beforeEach(() => {
    jest.mocked(useLocalSearchParams).mockReturnValue({})
  })

  test("navigates back to the map", async () => {
    await render(<CheckInDetails />)
    await waitFor(() => {
      expect(router.navigate).toHaveBeenCalledWith("/(app)/check-in")
    })
  })
})

describe("with an existing place", () => {
  beforeEach(() => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ place: JSON.stringify(place) })
  })

  test("shows the place name", async () => {
    await render(<CheckInDetails />)
    expect(await screen.findByText("Fooplatz")).toBeOnTheScreen()
  })

  test("shows the place’ address", async () => {
    await render(<CheckInDetails />)
    expect(
      await screen.findByText("Teststraße 12, 50678 Köln"),
    ).toBeOnTheScreen()
  })

  test("can go back to change the place", async () => {
    const user = userEvent.setup()
    await render(<CheckInDetails />)

    await user.press(await screen.findByLabelText("common.change"))
    expect(router.back).toHaveBeenCalled()
  })
})

describe("with a new place", () => {
  const newPlace = {
    latitude: 50.99,
    longitude: 6.99,
    name: "Neuplatz",
    address: {
      city: "Köln",
      country: "Deutschland",
      postalCode: "50678",
      region: null,
      street: "Neustraße",
      streetNumber: "420",
    },
  }

  beforeEach(() => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ newPlace: JSON.stringify(newPlace) })
  })

  test("shows the place name", async () => {
    await render(<CheckInDetails />)
    expect(await screen.findByText("Neuplatz")).toBeOnTheScreen()
  })

  test("shows the place’ address", async () => {
    await render(<CheckInDetails />)
    expect(
      await screen.findByText("Neustraße 420, 50678 Köln"),
    ).toBeOnTheScreen()
  })

  test("submits with the new place data", async () => {
    const createActivitySpy = jest.spyOn(DataActivities, "createActivity")
    const user = userEvent.setup()
    await render(<CheckInDetails />)

    const button = await screen.findByRole("button", {
      name: "check_in.submit_action",
    })
    expect(button).toBeOnTheScreen()
    await user.press(button)

    await waitFor(() => {
      expect(createActivitySpy).toHaveBeenCalledWith({
        kids: [],
        note: "",
        placeId: undefined,
        newPlace,
      })
    })
  })
})

describe("without adding details", () => {
  test("can check in", async () => {
    const createActivitySpy = jest.spyOn(DataActivities, "createActivity")
    const user = userEvent.setup()
    await render(<CheckInDetails />)

    const button = await screen.findByRole("button", {
      name: "check_in.submit_action",
    })
    expect(button).toBeOnTheScreen()

    await user.press(button)

    await waitFor(() => {
      expect(createActivitySpy).toHaveBeenCalledWith({
        kids: [],
        note: "",
        newPlace: undefined,
        placeId: place.id,
      })
    })

    await waitFor(() => {
      expect(router.navigate).toHaveBeenCalledWith("/(app)/check-in/success")
    })
  })
})

describe("kids selection", () => {
  beforeEach(() => {
    queryClient.setQueryData(["session"], {
      isAuthenticated: true,
      user: currentUser,
    })
  })

  test("lists all kids", async () => {
    await render(<CheckInDetails />)
    expect(await screen.findAllByRole("checkbox")).toHaveLength(3)
    expect(screen.getAllByRole("checkbox")[0]).toHaveTextContent(/Kid A/)
    expect(screen.getAllByRole("checkbox")[1]).toHaveTextContent(/Kid B/)
    expect(screen.getAllByRole("checkbox")[2]).toHaveTextContent(/Kid C/)
  })

  test("preselects all kids", async () => {
    await render(<CheckInDetails />)
    expect(
      await screen.findAllByRole("checkbox", { checked: true }),
    ).toHaveLength(3)
  })

  test("can change kids selection", async () => {
    const user = userEvent.setup()
    await render(<CheckInDetails />)

    const firstKid = (await screen.findAllByRole("checkbox"))[0]
    const secondKid = (await screen.findAllByRole("checkbox"))[1]
    expect(firstKid).toBeChecked()
    expect(secondKid).toBeChecked()

    await user.press(firstKid)
    expect(firstKid).not.toBeChecked()
    expect(secondKid).toBeChecked()

    await user.press(firstKid)
    await user.press(secondKid)
    expect(firstKid).toBeChecked()
    expect(secondKid).not.toBeChecked()
  })

  test("checks in with the selected kids", async () => {
    const createActivitySpy = jest.spyOn(DataActivities, "createActivity")
    const user = userEvent.setup()
    await render(<CheckInDetails />)

    const secondKid = (await screen.findAllByRole("checkbox"))[1]
    await user.press(secondKid)
    expect(secondKid).not.toBeChecked()

    const submit = await screen.findByRole("button", {
      name: "check_in.submit_action",
    })
    expect(submit).toBeEnabled()
    await user.press(submit)

    await waitFor(() => {
      expect(createActivitySpy).toHaveBeenCalledWith({
        kids: ["Kid A", "Kid C"],
        note: "",
        placeId: place.id,
      })
    })
  })
})

describe("note input", () => {
  test("shows a note input", async () => {
    await render(<CheckInDetails />)
    expect(
      await screen.findByLabelText("check_in.note_placeholder"),
    ).toBeOnTheScreen()
  })

  test("can enter a note", async () => {
    const user = userEvent.setup()
    await render(<CheckInDetails />)

    const input = await screen.findByLabelText("check_in.note_placeholder")
    await user.type(input, "Bringt Eis mit!!1")
    expect(input).toHaveDisplayValue("Bringt Eis mit!!1")
  })

  test("checks in with the note", async () => {
    const createActivitySpy = jest.spyOn(DataActivities, "createActivity")
    const user = userEvent.setup()
    await render(<CheckInDetails />)

    const input = await screen.findByLabelText("check_in.note_placeholder")
    await user.type(input, "Bringt Eis mit!!1")

    const submit = await screen.findByRole("button", {
      name: "check_in.submit_action",
    })
    expect(submit).toBeEnabled()
    await user.press(submit)

    await waitFor(() => {
      expect(createActivitySpy).toHaveBeenCalledWith({
        kids: [],
        note: "Bringt Eis mit!!1",
        placeId: place.id,
      })
    })
  })
})
