import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, RefreshControl, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useFeed } from "@/data/feed"
import { useAppUpdate } from "@/hooks/use-app-update"
import { formatAuthError } from "@/lib/auth"
import { checkout } from "@/lib/data"
import type { FeedItem } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { FeedEmptyState } from "@/ui/feed/feed-empty-state"
import { FeedListCard } from "@/ui/feed/feed-list-card"
import { FeedUpdateBanner } from "@/ui/feed/feed-update-banner"
import { FloatingActionButton } from "@/ui/floating-action-button"
import { icons } from "@/ui/icons"
import { ScrollAway } from "@/ui/scroll-away"
import { SectionHeader } from "@/ui/section-header"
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
  const appUpdate = useAppUpdate()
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
      Alert.alert(t("errors.checkout_failed"), formatAuthError(error))
    },
  })

  function confirmCheckout(checkInId: string) {
    Alert.alert(
      t("feed.checkout_confirmation_title"),
      t("feed.checkout_confirmation_description"),
      [
        {
          text: t("common.cancel"),
          style: "cancel",
        },
        {
          text: t("feed.checkout_action"),
          style: "destructive",
          onPress: () => handleCheckout.mutate(checkInId),
        },
      ],
    )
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
            title: t("feed.current_section_title"),
            color: "blue",
            data: [data.currentUserCheckin],
          }
        : undefined,
      data?.activeFriendCheckins.length
        ? {
            title: t("feed.friends_nearby_section_title"),
            color: "green",
            count: data.activeFriendCheckins.length,
            data: data.activeFriendCheckins,
          }
        : undefined,
      data?.pastCheckins.length
        ? {
            title: t("feed.past_section_title"),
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
            accessibilityLabel={t("check_in.start_action")}
            onPress={() => router.push("/(app)/check-in")}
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
                <FeedListCard
                  item={item}
                  currentUserId={firebaseUser?.uid}
                  checkoutLoading={
                    handleCheckout.isPending &&
                    handleCheckout.variables === item.checkInId
                  }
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
                <SectionHeader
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
              <View style={styles.listHeader}>
                {appUpdate.isVisible && (
                  <View style={styles.updateBannerContainer}>
                    <FeedUpdateBanner
                      isPending={appUpdate.isPending}
                      isDownloading={appUpdate.isDownloading}
                      isRestarting={appUpdate.isRestarting}
                      onInstall={appUpdate.onInstall}
                      onDismiss={appUpdate.onDismiss}
                    />
                  </View>
                )}
                {feedQuery.error && (
                  <View style={styles.messageContainer}>
                    <StatusMessage
                      title={t("feed.list_error_title")}
                      detail={formatAuthError(feedQuery.error)}
                      tone="error"
                    />
                  </View>
                )}

                {feedQuery.isPending && (
                  <View style={styles.messageContainer}>
                    <StatusMessage
                      title={t("feed.list_loading_title")}
                      detail={t("feed.list_loading_detail")}
                    />
                  </View>
                )}
              </View>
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
  listHeader: {
    gap: 12,
    marginTop: 16,
  },
  updateBannerContainer: {
    paddingHorizontal: 16,
  },
  messageContainer: {
    paddingHorizontal: 16,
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
