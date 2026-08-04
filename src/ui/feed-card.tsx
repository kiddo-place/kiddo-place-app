import { SymbolView } from "expo-symbols"
import { StyleSheet, View } from "react-native"

import type { FeedItem } from "@/lib/types"

import { AppButton } from "./app-button"
import { AppText } from "./app-text"
import { ChildrenSummary } from "./children-summary"
import { FeedStatusPill } from "./feed-status-pill"
import { icons } from "./icons"
import { PersonAvatar } from "./person-avatar"
import { colors } from "./theme"

export function FeedCard({
  item,
  currentUserId,
  onCheckOut,
}: {
  item: FeedItem
  currentUserId?: string
  onCheckOut?: (checkInId: string) => void
}) {
  const isCurrentUser = item.ownerId === currentUserId
  const isActive = item.status === "active"

  return (
    <View>
      <View
        style={[
          styles.card,
          isCurrentUser && isActive
            ? styles.currentCard
            : isActive
              ? styles.activeCard
              : styles.pastCard,
        ]}
      >
        <View style={styles.cardHeader}>
          <PersonAvatar
            displayName={item.ownerDisplayName}
            color={isCurrentUser && isActive ? "green" : "blue"}
          />

          <View style={styles.identity}>
            <View style={styles.identityLine}>
              <AppText weight="semibold" style={styles.ownerName}>
                {isCurrentUser ? "You" : item.ownerDisplayName}
              </AppText>
              <FeedStatusPill active={isActive} />
            </View>
            <AppText style={styles.timestamp}>
              {isActive
                ? `Checked in at ${activeTimeLabel(item.checkedInAt)}`
                : `Ended ${pastTimeLabel(item.checkedOutAt)}`}
            </AppText>
          </View>
        </View>

        <View style={styles.locationBlock}>
          <View style={styles.locationLabel}>
            <SymbolView
              name={icons.location}
              size={16}
              tintColor={colors.cyan}
            />
            <AppText weight="semibold" style={styles.locationKicker}>
              {isActive ? "AT" : "WAS AT"}
            </AppText>
          </View>
          <AppText weight="bold" style={styles.locationName}>
            {item.location.name}
          </AppText>
          <AppText style={styles.address}>{item.location.address}</AppText>
        </View>

        <ChildrenSummary names={item.children} color="green" />

        {!!item.note && (
          <View style={styles.note}>
            <View style={styles.noteHeader}>
              <SymbolView
                name={icons.note}
                size={15}
                tintColor={colors.yellow}
              />
              <AppText weight="semibold" style={styles.noteLabel}>
                NOTE
              </AppText>
            </View>
            <AppText style={styles.noteText}>{item.note}</AppText>
          </View>
        )}

        {isCurrentUser && isActive && (
          <AppButton
            title="Check out"
            variant="successOutline"
            icon={icons.checkOut}
            accessibilityLabel="Check out"
            onPress={() => onCheckOut?.(item.checkInId)}
            style={styles.checkOutButton}
          />
        )}
      </View>
    </View>
  )
}

function activeTimeLabel(timestamp: FeedItem["checkedInAt"]) {
  return (
    timestamp?.toDate().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    }) ?? "Just now"
  )
}

function pastTimeLabel(timestamp: FeedItem["checkedOutAt"]) {
  return (
    timestamp?.toDate().toLocaleDateString([], {
      month: "short",
      day: "numeric",
    }) ?? "Earlier"
  )
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderWidth: 1,
    borderRadius: 24,
    backgroundColor: colors.card,
  },
  currentCard: {
    borderColor: "#6FDC3D5C",
    backgroundColor: "#6FDC3D0D",
    boxShadow: "0 10px 28px 0 #6FDC3D1A",
  },
  activeCard: {
    borderColor: "#3DDCFF2E",
    backgroundColor: "#3DDCFF08",
  },
  pastCard: {
    opacity: 0.72,
    borderColor: "#FFFFFF16",
    backgroundColor: "#FFFFFF05",
  },
  cardHeader: {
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
  locationBlock: {
    marginTop: 20,
    paddingTop: 17,
    borderTopWidth: 1,
    borderTopColor: "#FFFFFF12",
  },
  locationLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  locationKicker: {
    color: "#8DEBFF",
    fontSize: 11,
    letterSpacing: 1.1,
  },
  locationName: {
    marginTop: 4,
    color: colors.white,
    fontSize: 24,
    lineHeight: 29,
  },
  address: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  note: {
    marginTop: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: "#FFC93D35",
    borderRadius: 16,
    borderTopLeftRadius: 6,
    backgroundColor: "#FFC93D0D",
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  noteLabel: {
    color: "#FFD970",
    fontSize: 10,
    letterSpacing: 1,
  },
  noteText: {
    marginTop: 6,
    color: colors.soft,
    fontSize: 15,
    lineHeight: 22,
  },
  checkOutButton: {
    marginTop: 18,
  },
})
