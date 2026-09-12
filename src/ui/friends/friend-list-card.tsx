import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { getFriend } from "@/data/friends"
import { useSession } from "@/data/session"
import { ApiFriendship } from "@/lib/models"

import { AppButton } from "../app-button"
import { AppText } from "../app-text"
import { icons } from "../icons"
import { PersonAvatar } from "../person-avatar"
import { colors } from "../theme"
import { WithChildren } from "../with-children"

export function FriendListCard({
  friendship,
  onRemove,
  loading = false,
}: {
  friendship: ApiFriendship
  onRemove: () => void
  loading?: boolean
}) {
  const { t } = useTranslation()
  const sessionQuery = useSession()
  const user = sessionQuery?.data?.user

  const friend = useMemo(() => {
    return getFriend(friendship, user?.id)
  }, [friendship, user?.id])

  return (
    <View style={styles.card} testID="friend-list-card">
      <View style={styles.header}>
        <PersonAvatar displayName={friend.profile.displayName} color="green" />
        <View style={styles.identity}>
          <AppText weight="semibold" style={styles.name}>
            {friend.profile.displayName}
          </AppText>
          <AppText style={styles.subtitle}>
            {t("friends.friend_status")}
          </AppText>
        </View>
      </View>

      <WithChildren
        names={friend.profile.kids}
        label={t("friends.children_label")}
        color="blue"
      />

      <AppButton
        title={t("friends.remove_action")}
        variant="danger"
        icon={icons.remove}
        loading={loading}
        accessibilityLabel={t("friends.remove_accessibility_label", {
          name: friend.profile.displayName,
        })}
        onPress={onRemove}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderWidth: 1,
    borderColor: "#FFFFFF1C",
    borderRadius: 23,
    backgroundColor: colors.card,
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
})
