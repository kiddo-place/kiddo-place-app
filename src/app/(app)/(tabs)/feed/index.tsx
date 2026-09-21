import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { Alert, RefreshControl, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { endActivity, useFeed } from "@/data/activities"
import { useSession } from "@/data/session"
import { useAppUpdate } from "@/hooks/use-app-update"
import { formatAuthError } from "@/lib/auth"
import { ApiActivity } from "@/lib/models"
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
  data: ApiActivity[]
}

export default function Feed() {
  const { t } = useTranslation()
  const router = useRouter()
  const sessionQuery = useSession()
  const headerHeight = useHeaderHeight()
  const feedQuery = useFeed()
  const appUpdate = useAppUpdate()
  const insets = useSafeAreaInsets()

  const user = sessionQuery.data?.user

  const handleCheckout = useMutation({
    mutationFn: (activityId: string) => endActivity(activityId),
    onSuccess: () => feedQuery.refetch(),
    onError: (error) => {
      Alert.alert(t("errors.checkout_failed"), formatAuthError(error))
    },
  })

  function confirmCheckout(activityId: string) {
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
          onPress: () => handleCheckout.mutate(activityId),
        },
      ],
    )
  }

  const sections = (
    [
      feedQuery.data?.currentUser.length
        ? {
            title: t("feed.current_section_title"),
            color: "blue",
            data: feedQuery.data?.currentUser,
          }
        : undefined,
      feedQuery.data?.activeFriends.length
        ? {
            title: t("feed.friends_nearby_section_title"),
            color: "green",
            count: feedQuery.data.activeFriends.length,
            data: feedQuery.data.activeFriends,
          }
        : undefined,
      feedQuery.data?.past.length
        ? {
            title: t("feed.past_section_title"),
            data: feedQuery.data.past,
          }
        : undefined,
    ] as (FeedSection | undefined)[]
  ).filter((section): section is FeedSection => section !== undefined)
  const hasFeedItems = sections.length > 0

  return (
    <View style={styles.screen}>
      <ScrollAway
        renderContent={() => (
          <FloatingActionButton
            accessibilityLabel={t("check_in.start_action")}
            onPress={() => router.navigate("/(app)/check-in")}
            renderIcon={({ color, size }) => (
              <SymbolView name={icons.location} size={size} tintColor={color} />
            )}
          />
        )}
      >
        {({ onScroll, SectionList }) => (
          <SectionList<ApiActivity, FeedSection>
            style={styles.list}
            contentContainerStyle={[
              styles.content,
              { paddingTop: headerHeight, paddingBottom: insets.bottom + 24 },
            ]}
            testID="feed-list"
            sections={sections}
            onScroll={onScroll}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.cardContainer}>
                <FeedListCard
                  item={item}
                  currentUserId={user?.id}
                  checkoutLoading={
                    handleCheckout.isPending &&
                    handleCheckout.variables === item.id
                  }
                  onCheckOut={() => confirmCheckout(item.id)}
                  onPress={() =>
                    router.navigate({
                      pathname: "/(app)/(tabs)/feed/[activityId]",
                      params: { activityId: item.id },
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
                refreshing={feedQuery.isRefetching}
                onRefresh={() => void feedQuery.refetch()}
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
