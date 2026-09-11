import { useTranslation } from "react-i18next"

import { EmptyState } from "../empty-state"
import { icons } from "../icons"
import { colors } from "../theme"

export function FriendEmptyState({
  kind,
}: {
  kind: "requests" | "friendships"
}) {
  const { t } = useTranslation()
  const isRequests = kind === "requests"

  return (
    <EmptyState
      icon={isRequests ? icons.people : icons.children}
      tintColor={isRequests ? colors.cyan : colors.lime}
      title={
        isRequests
          ? t("friends.empty_requests_title")
          : t("friends.empty_list_title")
      }
      description={
        isRequests
          ? t("friends.empty_requests_description")
          : t("friends.empty_list_description")
      }
    />
  )
}
