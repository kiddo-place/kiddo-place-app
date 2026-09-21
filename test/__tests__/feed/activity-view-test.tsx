import { useLocalSearchParams } from "expo-router"
import { Alert, Linking } from "react-native"

import ActivityDetails from "@/app/(app)/(tabs)/feed/[activityId]"
import { activityFactory, userFactory } from "@/test/factories"
import { activityEventFactory } from "@/test/factories/activity-event"
import { authenticate } from "@/test/mocks/credentials"
import { apiMock } from "@/test/mocks/http/server"
import { render, screen, userEvent } from "@/test/react"

beforeEach(async () => {
  await authenticate()
})

const user = userFactory.onboarded({ displayName: "It me" }).build()
const friend = userFactory.onboarded({ displayName: "Carsten Yo" }).build()
const userActivity = activityFactory
  .transient({ author: user })
  .params({ id: "user-activity-id", note: "Bringt Eis mit!!1" })
  .build()
const friendActivity = activityFactory
  .transient({ author: friend })
  .params({
    id: "friend-activity-id",
    note: "Bringt Eis mit!!1",
    kids: ["Fooria", "Barton"],
  })
  .build()

beforeEach(() => {
  apiMock.get("/v1/users/me", user)
  apiMock.get("/v1/activities/friend-activity-id", friendActivity)
  apiMock.get("/v1/activities/user-activity-id", userActivity)
})

describe("for a friend", () => {
  beforeEach(() => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ activityId: "friend-activity-id" })
  })

  test("shows the friend name", async () => {
    await render(<ActivityDetails />)
    expect(await screen.findByText("Carsten Yo")).toBeOnTheScreen()
  })

  test("shows the created date", async () => {
    await render(<ActivityDetails />)
    expect(await screen.findByText("feed.checked_in_at")).toBeOnTheScreen()
  })

  test("shows the note", async () => {
    await render(<ActivityDetails />)
    expect(await screen.findByText("Bringt Eis mit!!1")).toBeOnTheScreen()
  })

  test("shows place info", async () => {
    await render(<ActivityDetails />)
    expect(await screen.findByText("Testplatz")).toBeOnTheScreen()
    expect(
      await screen.findByText("Teststraße 12, 50678 Köln"),
    ).toBeOnTheScreen()
  })

  test("shows kids names", async () => {
    await render(<ActivityDetails />)
    expect(await screen.findByText("Fooria, Barton")).toBeOnTheScreen()
  })

  test("shows a map", async () => {
    await render(<ActivityDetails />)
    expect(await screen.findByTestId("map-view")).toBeOnTheScreen()
  })

  test("can open the location in a maps app", async () => {
    const openURLSpy = jest.spyOn(Linking, "openURL")
    const user = userEvent.setup()
    await render(<ActivityDetails />)

    const button = await screen.findByText("feed.open_in_maps_action")
    expect(button).toBeOnTheScreen()

    await user.press(button)
    expect(openURLSpy).toHaveBeenCalledWith(
      "http://maps.apple.com/?ll=50.9251,6.9631&q=Testplatz",
    )
  })

  test("has no checkout button", async () => {
    await render(<ActivityDetails />)
    expect(await screen.findByText("feed.checked_in_at")).toBeOnTheScreen()
    expect(screen.queryByText("feed.checkout_action")).not.toBeOnTheScreen()
  })
})

describe("for the current user", () => {
  beforeEach(() => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ activityId: "user-activity-id" })

    apiMock.post("/v1/activity_events", () => {
      userActivity.status = "ended"
      userActivity.endedAt = new Date()

      return activityEventFactory
        .params({
          activityId: userActivity.id,
          authorId: user.id,
          kind: "ended",
        })
        .build()
    })
  })

  test("shows a label to indicate the current user", async () => {
    await render(<ActivityDetails />)
    expect(await screen.findByText("feed.current_user_label")).toBeOnTheScreen()
  })

  test("can check out and shows the activity as ended", async () => {
    const alertSpy = jest
      .spyOn(Alert, "alert")
      .mockImplementation((_title, _description, actions) => {
        const checkoutAction = actions?.find(
          (a) => a.text === "feed.checkout_action",
        )
        // simulate confirming checkout
        checkoutAction?.onPress?.()
      })

    const ev = userEvent.setup()
    await render(<ActivityDetails />)

    const button = await screen.findByText("feed.checkout_action")
    expect(button).toBeOnTheScreen()
    await ev.press(button)

    expect(alertSpy).toHaveBeenCalled()
    expect(
      await screen.findByText("feed.location_ended_label"),
    ).toBeOnTheScreen()

    expect(screen.queryByText("feed.checkout_action")).not.toBeOnTheScreen()
  })
})
