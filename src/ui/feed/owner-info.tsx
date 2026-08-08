import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import type { FeedItem } from "@/lib/types"

import { AppText } from "../app-text"
import { PersonAvatar } from "../person-avatar"
import { colors } from "../theme"
import { FeedStatusPill } from "./status-pill"

export function FeedOwnerInfo({
  item,
  currentUserId,
}: {
  item: FeedItem
  currentUserId?: string
}) {
  const { t, i18n } = useTranslation()
  const isCurrentUser = item.ownerId === currentUserId
  const isActive = item.status === "active"

  return (
    <View style={styles.header}>
      <PersonAvatar
        displayName={item.ownerDisplayName}
        color={isCurrentUser && isActive ? "green" : "blue"}
      />

      <View style={styles.identity}>
        <View style={styles.identityLine}>
          <AppText weight="semibold" style={styles.ownerName}>
            {isCurrentUser
              ? t("feed.current_user_label")
              : item.ownerDisplayName}
          </AppText>
          <FeedStatusPill active={isActive} />
        </View>
        <AppText style={styles.timestamp}>
          {isActive
            ? t("feed.checked_in_at", {
                time: activeTimeLabel(
                  item.checkedInAt,
                  i18n.language,
                  t("feed.just_now"),
                ),
              })
            : t("feed.ended_at", {
                date: pastTimeLabel(
                  item.checkedOutAt,
                  i18n.language,
                  t("feed.ended_unspecified"),
                ),
              })}
        </AppText>
      </View>
    </View>
  )
}

function activeTimeLabel(
  timestamp: FeedItem["checkedInAt"],
  locale: string,
  fallback: string,
) {
  if (!timestamp) return fallback
  return timestamp.toDate().toLocaleTimeString(locale, {
    hour: "numeric",
    minute: "2-digit",
  })
}

function pastTimeLabel(
  timestamp: FeedItem["checkedOutAt"],
  locale: string,
  fallback: string,
) {
  if (!timestamp) return fallback
  return timestamp.toDate().toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
  })
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  identity: {
    flex: 1,
    gap: 4,
  },
  identityLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  ownerName: {
    color: colors.white,
    fontSize: 18,
  },
  timestamp: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 19,
  },
})
