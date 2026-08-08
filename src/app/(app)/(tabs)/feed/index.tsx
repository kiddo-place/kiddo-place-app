import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, RefreshControl, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useFeed } from "@/data/feed"
import { formatAuthError } from "@/lib/auth"
import { checkout } from "@/lib/data"
import type { FeedItem } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { FeedCard } from "@/ui/feed-card"
import { FeedEmptyState } from "@/ui/feed-empty-state"
import { FloatingActionButton } from "@/ui/floating-action-button"
import { icons } from "@/ui/icons"
import { ScrollAway } from "@/ui/scroll-away"
import { SectionHeading } from "@/ui/section-heading"
import { StatusMessage } from "@/ui/status-message"
import { colors } from "@/ui/theme"

type FeedSection = {
  title: string
  color?: "green" | "blue"
  count?: number
  data: FeedItem[]
}

export default function Feed() {
  const { t } = useTranslation()
  const router = useRouter()
  const { firebaseUser } = useAuth()
  const headerHeight = useHeaderHeight()
  const feedQuery = useFeed()
  const insets = useSafeAreaInsets()
  const [isRefreshing, setIsRefreshing] = useState(false)

  async function refreshFeed() {
    setIsRefreshing(true)
    try {
      await feedQuery.refetch()
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleCheckout = useMutation({
    mutationFn: (checkInId: string) => checkout(checkInId),
    onSuccess: () => feedQuery.refetch(),
    onError: (error) => {
      Alert.alert(t("errors.couldNotCheckOut"), formatAuthError(error))
    },
  })

  function confirmCheckout(checkInId: string) {
    Alert.alert(t("feed.checkOutQuestion"), t("feed.checkOutDescription"), [
      {
        text: t("common.cancel"),
        style: "cancel",
      },
      {
        text: t("feed.checkOut"),
        style: "destructive",
        onPress: () => handleCheckout.mutate(checkInId),
      },
    ])
  }

  const data = feedQuery.data
  const hasFeedItems = Boolean(
    data?.currentUserCheckin ||
    data?.activeFriendCheckins.length ||
    data?.pastCheckins.length,
  )
  const sections = (
    [
      data?.currentUserCheckin
        ? {
            title: t("feed.currentCheckIn"),
            color: "blue",
            data: [data.currentUserCheckin],
          }
        : undefined,
      data?.activeFriendCheckins.length
        ? {
            title: t("feed.friendsNearby"),
            color: "green",
            count: data.activeFriendCheckins.length,
            data: data.activeFriendCheckins,
          }
        : undefined,
      data?.pastCheckins.length
        ? {
            title: t("feed.pastCheckIns"),
            data: data.pastCheckins,
          }
        : undefined,
    ] as (FeedSection | undefined)[]
  ).filter((section): section is FeedSection => section !== undefined)

  return (
    <View style={styles.screen}>
      <ScrollAway
        renderContent={() => (
          <FloatingActionButton
            accessibilityLabel={t("checkIn.start")}
            onPress={() => router.push("/(app)/check-in" as never)}
            renderIcon={({ color, size }) => (
              <SymbolView name={icons.location} size={size} tintColor={color} />
            )}
          />
        )}
      >
        {({ onScroll, SectionList }) => (
          <SectionList<FeedItem, FeedSection>
            style={styles.list}
            contentContainerStyle={[
              styles.content,
              { paddingTop: headerHeight, paddingBottom: insets.bottom + 24 },
            ]}
            sections={sections}
            onScroll={onScroll}
            keyExtractor={(item: FeedItem) => item.checkInId}
            renderItem={({ item }: { item: FeedItem }) => (
              <View style={styles.cardContainer}>
                <FeedCard
                  item={item}
                  currentUserId={firebaseUser?.uid}
                  onCheckOut={() => confirmCheckout(item.checkInId)}
                  onPress={() =>
                    router.push({
                      pathname: "/(app)/(tabs)/feed/[checkInId]",
                      params: { checkInId: item.checkInId },
                    })
                  }
                />
              </View>
            )}
            renderSectionHeader={({ section }: { section: FeedSection }) => (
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
              <>
                {feedQuery.error && (
                  <View style={{ padding: 16 }}>
                    <StatusMessage
                      title={t("feed.errorTitle")}
                      detail={formatAuthError(feedQuery.error)}
                      tone="error"
                    />
                  </View>
                )}

                {feedQuery.isPending && (
                  <View style={{ padding: 16 }}>
                    <StatusMessage
                      title={t("feed.pendingTitle")}
                      detail={t("feed.pendingDetail")}
                    />
                  </View>
                )}
              </>
            }
            ListEmptyComponent={
              feedQuery.isSuccess && !hasFeedItems ? (
                <View style={{ marginTop: 16 }}>
                  <FeedEmptyState />
                </View>
              ) : null
            }
            initialNumToRender={8}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing || feedQuery.isRefetching}
                onRefresh={() => void refreshFeed()}
                colors={[colors.lime, colors.cyan]}
                tintColor={colors.lime}
                progressBackgroundColor={colors.background}
                progressViewOffset={headerHeight}
              />
            }
          />
        )}
      </ScrollAway>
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
