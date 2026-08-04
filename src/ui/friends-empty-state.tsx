import { EmptyState } from "./empty-state"
import { icons } from "./icons"
import { colors } from "./theme"

export function FriendsEmptyState({ kind }: { kind: "requests" | "friends" }) {
  const isRequests = kind === "requests"

  return (
    <EmptyState
      icon={isRequests ? icons.people : icons.children}
      tintColor={isRequests ? colors.cyan : colors.lime}
      title={isRequests ? "No pending requests" : "Your circle is waiting"}
      description={
        isRequests
          ? "New friend requests will show up here."
          : "Share your friend code to start building your circle."
      }
    />
  )
}
