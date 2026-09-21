import { useTranslation } from "react-i18next"
import { Pressable, StyleSheet } from "react-native"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"

import { ApiActivity } from "@/lib/models"

import { colors } from "../theme"
import { WithChildren } from "../with-children"
import { CheckinDivider } from "./checkin-divider"
import { FeedCheckInNote } from "./checkin-note"
import { FeedCheckoutButton } from "./checkout-button"
import { FeedLocation } from "./location"
import { FeedOwnerInfo } from "./owner-info"

export function FeedListCard({
  item,
  currentUserId,
  onCheckOut,
  checkoutLoading = false,
  onPress,
}: {
  item: ApiActivity
  currentUserId?: string
  onCheckOut?: (checkInId: string) => void
  checkoutLoading?: boolean
  onPress?: () => void
}) {
  const { t } = useTranslation()
  const scale = useSharedValue(1)
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <Animated.View
      style={[
        styles.card,
        item.authorId === currentUserId && item.status === "active"
          ? styles.currentCard
          : item.status === "active"
            ? styles.activeCard
            : styles.pastCard,
        animatedStyle,
      ]}
      testID="feed-card"
    >
      <Pressable
        accessibilityRole="button"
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
        <FeedOwnerInfo item={item} currentUserId={currentUserId} />
        <CheckinDivider />
        <FeedLocation
          place={item.placeSnapshot}
          active={item.status === "active"}
        />
        <CheckinDivider />
        <WithChildren
          names={item.kids}
          label={t("feed.children_label")}
          color="green"
        />
        <FeedCheckInNote note={item.note} />
        <FeedCheckoutButton
          item={item}
          currentUserId={currentUserId}
          onPress={onCheckOut}
          loading={checkoutLoading}
        />
      </Pressable>
    </Animated.View>
  )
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
    gap: 16,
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
})
