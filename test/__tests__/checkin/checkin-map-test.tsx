import * as Location from "expo-location"
import { router } from "expo-router"

import CheckInMap from "@/app/(app)/check-in"
import { placeFactory, userFactory } from "@/test/factories"
import { authenticate } from "@/test/mocks/credentials"
import { apiMock } from "@/test/mocks/http/server"
import { render, screen, userEvent, waitFor } from "@/test/react"

beforeEach(async () => {
  await authenticate()

  jest.mocked(Location.reverseGeocodeAsync).mockResolvedValue([
    {
      city: "Köln",
      streetNumber: "12",
      street: "Teststraße",
      country: "Deutschland",
      postalCode: "50678",
    } as any,
  ])
  jest.mocked(Location.getForegroundPermissionsAsync).mockResolvedValue({
    status: "granted",
    granted: true,
  } as any)
  jest.mocked(Location.requestForegroundPermissionsAsync).mockResolvedValue({
    status: "granted",
    granted: true,
  } as any)
  jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue({
    coords: { latitude: 51, longitude: 7 },
    timestamp: new Date().getTime(),
  } as any)
})

const currentUser = userFactory.onboarded({ displayName: "It me" }).build()

beforeEach(() => {
  apiMock.get("/v1/users/me", currentUser)
})

describe("map initialization", () => {
  test("initially checks for location permissions", async () => {
    await render(<CheckInMap />)
    await waitFor(() => {
      expect(Location.getCurrentPositionAsync).toHaveBeenCalled()
    })
    await screen.findByTestId("map-camera")
  })

  test("initially centers the map at the current location", async () => {
    await render(<CheckInMap />)
    expect(await screen.findByTestId("map-camera")).toHaveTextContent(
      /"zoomLevel":16/,
    )

    await waitFor(() => {
      expect(Location.getCurrentPositionAsync).toHaveBeenCalled()
    })

    expect(screen.getByTestId("map-camera")).toHaveTextContent(
      /"centerCoordinate":\[7,51\]/,
    )
  })

  test("waits for the current location before mounting the map", async () => {
    let resolveLocation: (location: Location.LocationObject) => void
    const locationPromise = new Promise<Location.LocationObject>((resolve) => {
      resolveLocation = resolve
    })
    jest
      .mocked(Location.getCurrentPositionAsync)
      .mockReturnValueOnce(locationPromise)

    await render(<CheckInMap />)
    expect(screen.queryByTestId("map-view")).not.toBeOnTheScreen()

    resolveLocation!({
      coords: { latitude: 51, longitude: 7 },
      timestamp: new Date().getTime(),
    } as Location.LocationObject)

    expect(await screen.findByTestId("map-camera")).toHaveTextContent(
      /"centerCoordinate":\[7,51\]/,
    )
  })

  test("uses live location updates when recentering", async () => {
    const user = userEvent.setup()
    await render(<CheckInMap />)
    await screen.findByTestId("map-camera")

    await user.press(screen.getByTestId("map-user-location-update"))
    await user.press(
      screen.getByRole("button", {
        name: "check_in.current_location_action",
      }),
    )

    expect(screen.getByTestId("map-camera")).toHaveTextContent(
      /"coordinates":\[8,52\]/,
    )
  })
})

describe("selecting a place", () => {
  const places = [
    placeFactory.params({ name: "Fooplatz" }).build(),
    placeFactory.params({ name: "Barplatz" }).build(),
    placeFactory.params({ name: "Bazplatz" }).build(),
  ]

  beforeEach(() => {
    apiMock.get("/v1/places", places)
  })

  test("shows place pins", async () => {
    await render(<CheckInMap />)
    expect(await screen.findAllByTestId("map-pin")).toHaveLength(3)

    expect(screen.getAllByTestId("map-pin")[0]).toHaveTextContent(/Fooplatz/)
    expect(screen.getAllByTestId("map-pin")[1]).toHaveTextContent(/Barplatz/)
    expect(screen.getAllByTestId("map-pin")[2]).toHaveTextContent(/Bazplatz/)
  })

  test("cannot continue without selecting a place", async () => {
    await render(<CheckInMap />)
    expect(
      await screen.findByRole("button", { name: "check_in.continue_action" }),
    ).toBeDisabled()
  })

  test("can continue after selecting an existing place", async () => {
    const user = userEvent.setup()
    await render(<CheckInMap />)
    expect(await screen.findAllByTestId("map-pin")).toHaveLength(3)

    await user.press(screen.getAllByTestId("map-pin")[0])

    expect(
      await screen.findByLabelText("check_in.submit_action"),
    ).toHaveTextContent(/Fooplatz/)

    const continueButton = screen.getByRole("button", {
      name: "check_in.continue_action",
    })
    expect(continueButton).toBeEnabled()

    await user.press(continueButton)

    const { relationshipNames: _, ...placeData } = places[0]

    expect(router.navigate).toHaveBeenCalledWith({
      pathname: "/(app)/check-in/details",
      params: {
        place: JSON.stringify(placeData),
        newPlace: undefined,
      },
    })
  })

  test("can click on map to add a new place", async () => {
    const user = userEvent.setup()
    await render(<CheckInMap />)
    expect(await screen.findAllByTestId("map-pin")).toHaveLength(3)

    await user.press(screen.getByTestId("map-view-somewhere"))
    expect(screen.getAllByTestId("map-pin")[3]).toHaveTextContent(
      /"coordinates":\[6\.99,50\.99\]/,
    )
    expect(screen.getAllByTestId("map-pin")[3]).toHaveTextContent(/"name":""/)

    const continueButton = screen.getByRole("button", {
      name: "check_in.continue_action",
    })
    expect(continueButton).toBeDisabled()

    const input = await screen.findByLabelText("check_in.new_place_placeholder")
    await user.type(input, "Neuplatz")

    expect(continueButton).toBeEnabled()

    await user.press(continueButton)

    expect(router.navigate).toHaveBeenCalledWith({
      pathname: "/(app)/check-in/details",
      params: {
        place: undefined,
        newPlace: JSON.stringify({
          latitude: 50.99,
          longitude: 6.99,
          name: "Neuplatz",
          address: {
            city: "Köln",
            country: "Deutschland",
            postalCode: "50678",
            region: null,
            street: "Teststraße",
            streetNumber: "12",
          },
        }),
      },
    })
  })
})
