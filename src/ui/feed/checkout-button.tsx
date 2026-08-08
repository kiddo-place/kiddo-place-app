import { useTranslation } from "react-i18next"

import type { FeedItem } from "@/lib/types"

import { AppButton } from "../app-button"
import { icons } from "../icons"

export function FeedCheckoutButton({
  item,
  currentUserId,
  onPress,
}: {
  item: FeedItem
  currentUserId?: string
  onPress?: (checkInId: string) => void
}) {
  const { t } = useTranslation()
  const isCurrentUser = item.ownerId === currentUserId
  const isActive = item.status === "active"

  if (!isCurrentUser || !isActive) return null

  return (
    <AppButton
      title={t("feed.checkout_action")}
      variant="successOutline"
      icon={icons.checkOut}
      accessibilityLabel={t("feed.checkout_action")}
      onPress={() => onPress?.(item.checkInId)}
    />
  )
}
