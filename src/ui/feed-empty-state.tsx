import { EmptyState } from "./empty-state"
import { icons } from "./icons"
import { colors } from "./theme"

export function FeedEmptyState() {
  return (
    <EmptyState
      icon={icons.location}
      tintColor={colors.cyan}
      title="Nothing happening yet"
      description="Check in somewhere and your shared feed will come to life."
    />
  )
}
