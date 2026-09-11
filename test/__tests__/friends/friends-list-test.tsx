import { Alert } from "react-native"

import Friends from "@/app/(app)/(tabs)/friends"
import * as DataFriendRequests from "@/data/friendRequests"
import { queryClient } from "@/query"
import {
  friendRequestFactory,
  friendshipFactory,
  userFactory,
} from "@/test/factories"
import { authenticate } from "@/test/mocks/credentials"
import { apiMock } from "@/test/mocks/http/server"
import { render, screen, userEvent, waitFor, within } from "@/test/react"

const currentUser = userFactory.onboarded({ displayName: "It me" }).build()

beforeEach(async () => {
  await authenticate()
  apiMock.get("/v1/users/me", currentUser)
  queryClient.setQueryData(["session"], {
    isAuthenticated: true,
    user: currentUser,
  })
})

describe("friend code", () => {
  test("shows the user's friend code", async () => {
    await render(<Friends />)
    const codeSection = await screen.findByTestId("your-friend-code")

    expect(
      within(codeSection).getByText("friends.friend_code_label"),
    ).toBeOnTheScreen()

    expect(codeSection).toHaveTextContent(
      currentUser.friendCode?.code ?? "NOPE_NEVER",
      { exact: false },
    )
  })
})

describe("friends list", () => {
  const friendships = [
    friendshipFactory
      .transient({
        requester: currentUser,
        recipient: userFactory.onboarded({ displayName: "Friend A" }).build(),
      })
      .build(),
    friendshipFactory
      .transient({
        requester: userFactory.onboarded({ displayName: "Friend B" }).build(),
        recipient: currentUser,
      })
      .build(),
    friendshipFactory
      .transient({
        requester: userFactory.onboarded({ displayName: "Friend C" }).build(),
        recipient: currentUser,
      })
      .build(),
  ]

  beforeEach(() => {
    apiMock.get("/v1/friendships", friendships)
    apiMock.delete("/v1/friendships/:id", (body) => {
      friendships.splice(0, 1)

      return friendshipFactory.params(body as any).build()
    })
  })

  test("lists all friends", async () => {
    await render(<Friends />)
    const friendsSection = await screen.findByRole("list", {
      name: "friends.list_section_title",
    })

    expect(
      within(friendsSection).getAllByText("friends.friend_status"),
    ).toHaveLength(3)
    expect(within(friendsSection).getByText("Friend A")).toBeOnTheScreen()
    expect(within(friendsSection).getByText("Friend B")).toBeOnTheScreen()
    expect(within(friendsSection).getByText("Friend C")).toBeOnTheScreen()
  })

  test("shows empty without friends", async () => {
    apiMock.get("/v1/friendships", [])

    await render(<Friends />)
    const friendsSection = await screen.findByRole("list", {
      name: "friends.list_section_title",
    })

    expect(
      within(friendsSection).getByText("friends.empty_list_title"),
    ).toBeOnTheScreen()
  })

  test("can remove a friend", async () => {
    const alertSpy = jest
      .spyOn(Alert, "alert")
      .mockImplementation((_title, _description, actions) => {
        const removeAction = actions?.find(
          (a) => a.text === "friends.remove_action",
        )
        // simulate confirming removing
        removeAction?.onPress?.()
      })

    const user = userEvent.setup()
    await render(<Friends />)

    const friendsSection = await screen.findByRole("list", {
      name: "friends.list_section_title",
    })

    expect(within(friendsSection).getByText("Friend A")).toBeOnTheScreen()
    const firstFriendCard =
      within(friendsSection).getAllByTestId("friend-list-card")[0]
    const removeButton = within(firstFriendCard).getByRole("button", {
      name: "friends.remove_accessibility_label",
    })
    expect(removeButton).toBeEnabled()

    await user.press(removeButton)

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        "friends.remove_confirmation_title",
        expect.anything(),
        expect.anything(),
      )
    })

    expect(within(friendsSection).queryByText("Friend A")).not.toBeOnTheScreen()
    expect(within(friendsSection).getByText("Friend B")).toBeOnTheScreen()
    expect(within(friendsSection).getByText("Friend C")).toBeOnTheScreen()
  })
})

describe("friend requests", () => {
  beforeEach(() => {
    const friendRequests = [
      friendRequestFactory
        .params({ id: "req-1" })
        .transient({
          recipient: currentUser,
          sender: userFactory
            .onboarded({ displayName: "Sender A", kids: ["Foo", "Bar"] })
            .build(),
        })
        .build(),
      friendRequestFactory
        .params({ id: "req-2" })
        .transient({
          recipient: currentUser,
          sender: userFactory
            .onboarded({ displayName: "Sender B", kids: ["Baz"] })
            .build(),
        })
        .build(),
      friendRequestFactory
        .params({ id: "req-3" })
        .transient({
          recipient: currentUser,
          sender: userFactory
            .onboarded({ displayName: "Sender C", kids: [] })
            .build(),
        })
        .build(),
    ]

    apiMock.get("/v1/friend_requests", friendRequests)
    apiMock.patch("/v1/friend_requests/:id/accept", (body) => {
      friendRequests.splice(0, 1)
      return friendRequestFactory.params(body as any).build()
    })
    apiMock.patch("/v1/friend_requests/:id/ignore", (body) => {
      friendRequests.splice(0, 1)
      return friendRequestFactory.params(body as any).build()
    })
  })

  test("lists all reuqests", async () => {
    await render(<Friends />)
    const requestsSection = await screen.findByRole("list", {
      name: "friends.requests_section_title",
    })

    expect(
      within(requestsSection).getAllByText("friends.request_description"),
    ).toHaveLength(3)
    expect(within(requestsSection).getByText("Sender A")).toBeOnTheScreen()
    expect(within(requestsSection).getByText("Sender B")).toBeOnTheScreen()
    expect(within(requestsSection).getByText("Sender C")).toBeOnTheScreen()
  })

  test("shows empty without friend requests", async () => {
    apiMock.get("/v1/friend_requests", [])

    await render(<Friends />)
    const requestsSection = await screen.findByRole("list", {
      name: "friends.requests_section_title",
    })

    expect(
      within(requestsSection).getByText("friends.empty_requests_title"),
    ).toBeOnTheScreen()
  })

  test("can accept a request", async () => {
    const respondSpy = jest.spyOn(DataFriendRequests, "respondToFriendRequest")
    const user = userEvent.setup()
    await render(<Friends />)

    const requestsSection = await screen.findByRole("list", {
      name: "friends.requests_section_title",
    })

    expect(within(requestsSection).getByText("Sender A")).toBeOnTheScreen()
    const acceptButton = within(requestsSection).getByRole("button", {
      name: "common.accept Sender A",
    })
    expect(acceptButton).toBeEnabled()

    await user.press(acceptButton)

    await waitFor(() => {
      expect(respondSpy).toHaveBeenCalledWith("req-1", "accept")
    })

    expect(
      within(requestsSection).queryByText("Sender A"),
    ).not.toBeOnTheScreen()
    expect(within(requestsSection).getByText("Sender B")).toBeOnTheScreen()
    expect(within(requestsSection).getByText("Sender C")).toBeOnTheScreen()
  })

  test("can ignore a request", async () => {
    const respondSpy = jest.spyOn(DataFriendRequests, "respondToFriendRequest")
    const alertSpy = jest
      .spyOn(Alert, "alert")
      .mockImplementation((_title, _description, actions) => {
        const ignoreAction = actions?.find((a) => a.text === "common.ignore")
        // simulate confirming removing
        ignoreAction?.onPress?.()
      })

    const user = userEvent.setup()
    await render(<Friends />)

    const requestsSection = await screen.findByRole("list", {
      name: "friends.requests_section_title",
    })

    expect(within(requestsSection).getByText("Sender A")).toBeOnTheScreen()
    const ignoreButton = within(requestsSection).getByRole("button", {
      name: "common.ignore Sender A",
    })
    expect(ignoreButton).toBeEnabled()

    await user.press(ignoreButton)

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        "friends.ignore_request_title",
        expect.anything(),
        expect.anything(),
      )
    })

    await waitFor(() => {
      expect(respondSpy).toHaveBeenCalledWith("req-1", "ignore")
    })

    expect(
      within(requestsSection).queryByText("Sender A"),
    ).not.toBeOnTheScreen()
    expect(within(requestsSection).getByText("Sender B")).toBeOnTheScreen()
    expect(within(requestsSection).getByText("Sender C")).toBeOnTheScreen()
  })
})
