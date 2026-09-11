import { router } from "expo-router"
import { Alert } from "react-native"

import Feed from "@/app/(app)/(tabs)/feed"
import { activityFactory, userFactory } from "@/test/factories"
import { activityEventFactory } from "@/test/factories/activity-event"
import { authenticate } from "@/test/mocks/credentials"
import { apiMock } from "@/test/mocks/http/server"
import { render, screen, userEvent, waitFor, within } from "@/test/react"

jest.mock("expo-updates", () => ({
  useUpdates: () => ({}),
}))

beforeEach(async () => {
  await authenticate()
})

const user = userFactory.onboarded().build()

describe("activity list", () => {
  beforeEach(() => {
    apiMock.get("/v1/users/me", user)
    apiMock.get(
      {
        path: "/v1/activities",
        query: { "filter[author_id]": user.id, "filter[status]": "active" },
      },
      activityFactory
        .transient({ author: user })
        .params({ note: "I am current user", id: "current-user-activity-id" })
        .buildList(1),
    )
    apiMock.get(
      {
        path: "/v1/activities",
        query: {
          "filter[author_id][not_equals]": user.id,
          "filter[status]": "active",
        },
      },
      activityFactory.params({ note: "I am active friend" }).buildList(2),
    )
    apiMock.get(
      {
        path: "/v1/activities",
        query: { "filter[status]": "ended" },
      },
      [
        activityFactory
          .transient({ author: user })
          .params({ note: "I am ended", status: "ended" })
          .build(),
        ...activityFactory
          .params({ note: "I am ended", status: "ended" })
          .buildList(4),
      ],
    )
  })

  test("shows the current user’s activity", async () => {
    await render(<Feed />)
    expect(
      await screen.findByText("feed.current_section_title"),
    ).toBeOnTheScreen()
    expect(screen.getAllByText("I am current user")).toHaveLength(1)
  })

  test("shows active friends’ activities", async () => {
    await render(<Feed />)
    expect(
      await screen.findByText("feed.friends_nearby_section_title"),
    ).toBeOnTheScreen()
    expect(screen.getAllByText("I am active friend")).toHaveLength(2)
  })

  test("shows ended activities", async () => {
    await render(<Feed />)
    const pastSection = await screen.findByRole("list", {
      name: "feed.past_section_title",
    })

    expect(within(pastSection).getAllByText("I am ended")).toHaveLength(5)
  })

  test("can navigate to an activity", async () => {
    const user = userEvent.setup()
    await render(<Feed />)

    await user.press(
      await screen.findByRole("button", { name: /I am current user/ }),
    )

    expect(router.navigate).toHaveBeenCalledWith({
      pathname: "/(app)/(tabs)/feed/[activityId]",
      params: { activityId: "current-user-activity-id" },
    })
  })

  describe("without user’s active activities", () => {
    beforeEach(() => {
      apiMock.get(
        {
          path: "/v1/activities",
          query: { "filter[author_id]": user.id, "filter[status]": "active" },
        },
        [],
      )
    })

    test("has no section for it", async () => {
      await render(<Feed />)
      await screen.findByText("feed.friends_nearby_section_title")

      expect(
        screen.queryByText("feed.current_section_title"),
      ).not.toBeOnTheScreen()
    })
  })

  describe("without friends’ active activities", () => {
    beforeEach(() => {
      apiMock.get(
        {
          path: "/v1/activities",
          query: {
            "filter[author_id][not_equals]": user.id,
            "filter[status]": "active",
          },
        },
        [],
      )
    })

    test("has no section for it", async () => {
      await render(<Feed />)
      await screen.findByText("feed.current_section_title")

      expect(
        screen.queryByText("feed.friends_nearby_section_title"),
      ).not.toBeOnTheScreen()
    })
  })

  describe("without ended activities", () => {
    beforeEach(() => {
      apiMock.get(
        {
          path: "/v1/activities",
          query: { "filter[status]": "ended" },
        },
        [],
      )
    })

    test("has no section for it", async () => {
      await render(<Feed />)
      await screen.findByText("feed.current_section_title")

      expect(
        screen.queryByText("feed.past_section_title"),
      ).not.toBeOnTheScreen()
    })
  })

  describe("without any activities", () => {
    beforeEach(() => {
      apiMock.get(
        {
          path: "/v1/activities",
          query: { "filter[status]": "ended" },
        },
        [],
      )
      apiMock.get(
        {
          path: "/v1/activities",
          query: {
            "filter[author_id][not_equals]": user.id,
            "filter[status]": "active",
          },
        },
        [],
      )
      apiMock.get(
        {
          path: "/v1/activities",
          query: { "filter[author_id]": user.id, "filter[status]": "active" },
        },
        [],
      )
    })

    test("shows an empty item", async () => {
      await render(<Feed />)
      expect(await screen.findByText("feed.empty_title")).toBeOnTheScreen()
    })
  })

  describe("ending an activity", () => {
    beforeEach(() => {
      const currentActivity = activityFactory
        .transient({ author: user })
        .params({ note: "I am current user" })
        .build()
      const currentActivities = [currentActivity]
      const endedActivities = activityFactory
        .params({ note: "I am ended", status: "ended" })
        .buildList(5)

      apiMock.get(
        {
          path: "/v1/activities",
          query: { "filter[author_id]": user.id, "filter[status]": "active" },
        },
        currentActivities,
      )
      apiMock.get(
        {
          path: "/v1/activities",
          query: { "filter[status]": "ended" },
        },
        endedActivities,
      )

      apiMock.post("/v1/activity_events", () => {
        currentActivity.status = "ended"
        currentActivity.endedAt = new Date()

        currentActivities.splice(currentActivities.indexOf(currentActivity), 1)
        endedActivities.unshift(currentActivity)

        return activityEventFactory
          .params({
            activityId: currentActivity.id,
            authorId: user.id,
            kind: "ended",
          })
          .build()
      })
    })

    test("has an end button on the user’s active activity", async () => {
      await render(<Feed />)

      const currentSection = await screen.findByRole("list", {
        name: "feed.current_section_title",
      })

      expect(
        within(currentSection).getByRole("button", {
          name: "feed.checkout_action",
        }),
      ).toBeOnTheScreen()
    })

    test("has no end button friends’ active activities", async () => {
      await render(<Feed />)

      const friendsSection = await screen.findByRole("list", {
        name: "feed.friends_nearby_section_title",
      })

      expect(
        within(friendsSection).queryByRole("button", {
          name: "feed.checkout_action",
        }),
      ).not.toBeOnTheScreen()
    })

    test("has no end button on past activities", async () => {
      await render(<Feed />)

      const pastSection = await screen.findByRole("list", {
        name: "feed.past_section_title",
      })

      expect(
        within(pastSection).queryByRole("button", {
          name: "feed.checkout_action",
        }),
      ).not.toBeOnTheScreen()
    })

    test("can end the current activity", async () => {
      const alertSpy = jest
        .spyOn(Alert, "alert")
        .mockImplementation((_title, _description, actions) => {
          const checkoutAction = actions?.find(
            (a) => a.text === "feed.checkout_action",
          )
          // simulate confirming checkout
          checkoutAction?.onPress?.()
        })

      const user = userEvent.setup()
      await render(<Feed />)

      const currentSection = await screen.findByRole("list", {
        name: "feed.current_section_title",
      })

      const button = within(currentSection).getByRole("button", {
        name: "feed.checkout_action",
      })

      await user.press(button)

      expect(alertSpy).toHaveBeenCalledWith(
        "feed.checkout_confirmation_title",
        expect.anything(),
        expect.anything(),
      )

      await waitFor(() => {
        expect(
          screen.queryByRole("list", {
            name: "feed.current_section_title",
          }),
        ).not.toBeOnTheScreen()
      })

      const pastSection = await screen.findByRole("list", {
        name: "feed.past_section_title",
      })

      expect(within(pastSection).getAllByText("I am ended")).toHaveLength(5)
      expect(
        within(pastSection).getAllByText("I am current user"),
      ).toHaveLength(1)
    })
  })
})

describe("new activity button", () => {
  test("can navigate to create a new activity", async () => {
    const user = userEvent.setup()
    await render(<Feed />)

    const button = await screen.findByLabelText("check_in.start_action")
    expect(button).toBeOnTheScreen()
    await user.press(button)

    expect(router.navigate).toHaveBeenCalledWith("/(app)/check-in")
  })
})
