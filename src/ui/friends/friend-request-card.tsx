import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { ApiFriendRequest } from "@/lib/models"

import { AppButton } from "../app-button"
import { AppText } from "../app-text"
import { icons } from "../icons"
import { PersonAvatar } from "../person-avatar"
import { colors } from "../theme"
import { WithChildren } from "../with-children"

export function FriendRequestCard({
  request,
  onAccept,
  onIgnore,
  accepting = false,
  ignoring = false,
}: {
  request: ApiFriendRequest
  onAccept: () => void
  onIgnore: () => void
  accepting?: boolean
  ignoring?: boolean
}) {
  const { t } = useTranslation()

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <PersonAvatar displayName={request.senderProfile.displayName} />
        <View style={styles.identity}>
          <AppText weight="semibold" style={styles.name}>
            {request.senderProfile.displayName}
          </AppText>
          <AppText style={styles.subtitle}>
            {t("friends.request_description")}
          </AppText>
        </View>
      </View>

      <WithChildren
        names={request.senderProfile.kids}
        label={t("friends.children_label")}
        color="green"
      />

      <View style={styles.actions}>
        <AppButton
          title={t("common.accept")}
          variant="primary"
          icon={icons.accept}
          loading={accepting}
          disabled={ignoring}
          accessibilityLabel={`${t("common.accept")} ${request.senderProfile.displayName}`}
          onPress={onAccept}
          style={styles.actionButton}
        />
        <AppButton
          title={t("common.ignore")}
          variant="secondary"
          loading={ignoring}
          disabled={accepting}
          accessibilityLabel={`${t("common.ignore")} ${request.senderProfile.displayName}`}
          onPress={onIgnore}
          style={styles.actionButton}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderWidth: 1,
    borderColor: "#3DDCFF35",
    borderRadius: 23,
    backgroundColor: "#3DDCFF08",
    gap: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  identity: {
    flex: 1,
    gap: 3,
  },
  name: {
    color: colors.white,
    fontSize: 18,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 19,
  },
  actions: {
    flexDirection: "row",
    gap: 9,
  },
  actionButton: {
    flex: 1,
  },
})
