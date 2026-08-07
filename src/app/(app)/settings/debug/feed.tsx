import { Stack } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { Alert, SectionList, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { debugCurrentUserId, debugFeedItems } from "@/lib/mock-data"
import type { FeedItem } from "@/lib/types"
import { FeedCard } from "@/ui/feed-card"
import { FeedEmptyState } from "@/ui/feed-empty-state"
import { FeedIntro } from "@/ui/feed-intro"
import { ListHeader } from "@/ui/list-header"
import { SectionHeading } from "@/ui/section-heading"
import { colors } from "@/ui/theme"

type PreviewSection = {
  title: string
  color?: "green" | "blue"
  count?: number
  data: FeedItem[]
}

export default function DebugFeed() {
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()

  if (!__DEV__) return null

  const current = debugFeedItems.filter(
    (item) => item.ownerId === debugCurrentUserId,
  )
  const friends = debugFeedItems.filter(
    (item) => item.ownerId !== debugCurrentUserId && item.status === "active",
  )
  const past = debugFeedItems.filter((item) => item.status === "checkedOut")
  const sections = (
    [
      current.length
        ? { title: "Your check-in", color: "blue", data: current }
        : undefined,
      friends.length
        ? {
            title: "Friends nearby",
            color: "green",
            count: friends.length,
            data: friends,
          }
        : undefined,
      past.length ? { title: "Past check-ins", data: past } : undefined,
    ] as (PreviewSection | undefined)[]
  ).filter((section): section is PreviewSection => section !== undefined)

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerTitle: "Feed Preview" }} />

      <SectionList<FeedItem, PreviewSection>
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight, paddingBottom: insets.bottom + 24 },
        ]}
        sections={sections}
        keyExtractor={(item) => item.checkInId}
        renderItem={({ item }) => (
          <View style={styles.cardContainer}>
            <FeedCard
              item={item}
              currentUserId={debugCurrentUserId}
              onCheckOut={() =>
                Alert.alert("Preview only", "Checkout is disabled here.")
              }
            />
          </View>
        )}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <SectionHeading
              label={section.title}
              color={section.color}
              count={section.count}
            />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
        SectionSeparatorComponent={() => (
          <View style={styles.sectionSeparator} />
        )}
        ListHeaderComponent={
          <ListHeader
            intro={
              <FeedIntro
                displayName="Preview"
                currentUserCheckin={current.find(
                  (item) => item.status === "active",
                )}
                activeFriendCheckins={friends}
                pastCheckins={past}
              />
            }
            errorTitle="The feed is taking a break"
            pending={false}
            pendingTitle="Finding your circle"
            pendingDetail="Loading the latest check-ins..."
          />
        }
        ListEmptyComponent={<FeedEmptyState />}
        initialNumToRender={8}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 36,
  },
  cardContainer: {
    paddingHorizontal: 16,
  },
  sectionHeader: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  itemSeparator: {
    height: 12,
  },
  sectionSeparator: {
    height: 12,
  },
})
