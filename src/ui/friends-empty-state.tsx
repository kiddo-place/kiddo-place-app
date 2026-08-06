import { useTranslation } from "react-i18next"

import { EmptyState } from "./empty-state"
import { icons } from "./icons"
import { colors } from "./theme"

export function FriendsEmptyState({ kind }: { kind: "requests" | "friends" }) {
  const { t } = useTranslation()
  const isRequests = kind === "requests"

  return (
    <EmptyState
      icon={isRequests ? icons.people : icons.children}
      tintColor={isRequests ? colors.cyan : colors.lime}
      title={
        isRequests
          ? t("friends.noPendingRequests")
          : t("friends.yourCircleWaiting")
      }
      description={
        isRequests
          ? t("friends.noPendingRequestsDescription")
          : t("friends.yourCircleWaitingDescription")
      }
    />
  )
}
