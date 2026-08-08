import { useTranslation } from "react-i18next"

import { EmptyState } from "../empty-state"
import { icons } from "../icons"
import { colors } from "../theme"

export function FeedEmptyState() {
  const { t } = useTranslation()

  return (
    <EmptyState
      icon={icons.location}
      tintColor={colors.cyan}
      title={t("feed.empty_title")}
      description={t("feed.empty_description")}
    />
  )
}
