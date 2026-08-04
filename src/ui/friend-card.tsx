import { StyleSheet, View } from "react-native"

import type { Friend } from "@/lib/types"

import { AppButton } from "./app-button"
import { AppText } from "./app-text"
import { ChildrenSummary } from "./children-summary"
import { icons } from "./icons"
import { PersonAvatar } from "./person-avatar"
import { colors } from "./theme"

export function FriendCard({
  friend,
  onRemove,
}: {
  friend: Friend
  onRemove: () => void
}) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <PersonAvatar displayName={friend.displayName} color="green" />
        <View style={styles.identity}>
          <AppText weight="semibold" style={styles.name}>
            {friend.displayName}
          </AppText>
          <AppText style={styles.subtitle}>kiddo.place friend</AppText>
        </View>
      </View>

      <ChildrenSummary names={friend.children} color="blue" />

      <AppButton
        title="Remove friend"
        variant="danger"
        icon={icons.remove}
        accessibilityLabel={`Remove ${friend.displayName}`}
        onPress={onRemove}
        style={styles.removeButton}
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
  removeButton: {
    marginTop: 18,
  },
})
