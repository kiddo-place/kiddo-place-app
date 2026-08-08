import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet, View } from "react-native"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"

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
  onPress,
}: {
  item: FeedItem
  currentUserId?: string
  onCheckOut?: (checkInId: string) => void
  onPress?: () => void
}) {
  const scale = useSharedValue(1)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <Animated.View
      style={[
        styles.card,
        item.ownerId === currentUserId && item.status === "active"
          ? styles.currentCard
          : item.status === "active"
            ? styles.activeCard
            : styles.pastCard,
        animatedStyle,
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={
          onPress
            ? () => (scale.value = withTiming(0.97, { duration: 70 }))
            : undefined
        }
        onPressOut={
          onPress
            ? () => (scale.value = withTiming(1, { duration: 100 }))
            : undefined
        }
        style={styles.cardContent}
      >
        <FeedCardContent
          item={item}
          currentUserId={currentUserId}
          onCheckOut={onCheckOut}
        />
      </Pressable>
    </Animated.View>
  )
}

export function FeedCardContent({
  item,
  currentUserId,
  onCheckOut,
}: {
  item: FeedItem
  currentUserId?: string
  onCheckOut?: (checkInId: string) => void
}) {
  const { t, i18n } = useTranslation()
  const isCurrentUser = item.ownerId === currentUserId
  const isActive = item.status === "active"

  return (
    <View>
      <View style={styles.cardHeader}>
        <PersonAvatar
          displayName={item.ownerDisplayName}
          color={isCurrentUser && isActive ? "green" : "blue"}
        />

        <View style={styles.identity}>
          <View style={styles.identityLine}>
            <AppText weight="semibold" style={styles.ownerName}>
              {isCurrentUser ? t("common.you") : item.ownerDisplayName}
            </AppText>
            <FeedStatusPill active={isActive} />
          </View>
          <AppText style={styles.timestamp}>
            {isActive
              ? t("feed.checkedInAt", {
                  time: activeTimeLabel(item.checkedInAt, i18n.language),
                })
              : t("feed.ended", {
                  date: pastTimeLabel(item.checkedOutAt, i18n.language),
                })}
          </AppText>
        </View>
      </View>

      <View style={styles.locationBlock}>
        <View style={styles.locationLabel}>
          <SymbolView name={icons.location} size={16} tintColor={colors.cyan} />
          <AppText weight="semibold" style={styles.locationKicker}>
            {isActive ? t("feed.at") : t("feed.wasAt")}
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
            <SymbolView name={icons.note} size={15} tintColor={colors.yellow} />
            <AppText weight="semibold" style={styles.noteLabel}>
              {t("feed.note")}
            </AppText>
          </View>
          <AppText style={styles.noteText}>{item.note}</AppText>
        </View>
      )}

      {isCurrentUser && isActive && (
        <AppButton
          title={t("feed.checkOut")}
          variant="successOutline"
          icon={icons.checkOut}
          accessibilityLabel={t("feed.checkOut")}
          onPress={() => onCheckOut?.(item.checkInId)}
          style={styles.checkOutButton}
        />
      )}
    </View>
  )
}

function activeTimeLabel(timestamp: FeedItem["checkedInAt"], locale: string) {
  if (!timestamp) return locale === "de" ? "Gerade eben" : "Just now"
  return timestamp.toDate().toLocaleTimeString(locale, {
    hour: "numeric",
    minute: "2-digit",
  })
}

function pastTimeLabel(timestamp: FeedItem["checkedOutAt"], locale: string) {
  if (!timestamp) return locale === "de" ? "Früher" : "Earlier"
  return timestamp.toDate().toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
  })
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 24,
    backgroundColor: colors.card,
  },
  cardContent: {
    padding: 18,
    borderRadius: 24,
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
