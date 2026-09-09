import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, RefreshControl, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import {
  removeFriend,
  respondToFriendRequest,
  useFriends,
} from "@/data/friends"
import { formatAuthError } from "@/lib/auth"
import type { Friend, FriendRequest } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { FloatingActionButton } from "@/ui/floating-action-button"
import { FriendEmptyState } from "@/ui/friends/friend-empty-state"
import { FriendListCard } from "@/ui/friends/friend-list-card"
import { FriendRequestCard } from "@/ui/friends/friend-request-card"
import { YourFriendCode } from "@/ui/friends/your-friend-code"
import { icons } from "@/ui/icons"
import { ScrollAway } from "@/ui/scroll-away"
import { SectionHeader } from "@/ui/section-header"
import { StatusMessage } from "@/ui/status-message"
import { colors } from "@/ui/theme"

type FriendsListItem =
  | { type: "request"; request: FriendRequest }
  | { type: "friend"; friend: Friend }
  | { type: "empty"; kind: "requests" | "friends" }

type FriendsSection = {
  key: "requests" | "friends"
  title: string
  color: "green" | "blue"
  count: number
  data: FriendsListItem[]
}

export default function Friends() {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const router = useRouter()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()
  const friendsQuery = useFriends()
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRequestRespond = useMutation({
    mutationFn: (opts: { requestId: string; action: "accept" | "ignore" }) =>
      respondToFriendRequest(opts.requestId, opts.action),
    onSuccess: () => friendsQuery.refetch(),
    onError: (error) => {
      Alert.alert(
        t("errors.friend_request_response_failed"),
        formatAuthError(error),
      )
    },
  })

  const handleRemoveFriend = useMutation({
    mutationFn: (opts: { friendshipId: string }) =>
      removeFriend(opts.friendshipId),
    onSuccess: () => friendsQuery.refetch(),
    onError: (error) => {
      Alert.alert(t("errors.friend_remove_failed"), formatAuthError(error))
    },
  })

  async function refreshFriends() {
    setIsRefreshing(true)
    try {
      await friendsQuery.refetch()
    } finally {
      setIsRefreshing(false)
    }
  }

  function confirmIgnoreRequest(requestId: string) {
    Alert.alert(
      t("friends.ignore_request_title"),
      t("friends.ignore_request_description"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.ignore"),
          style: "destructive",
          onPress: () =>
            handleRequestRespond.mutate({ requestId, action: "ignore" }),
        },
      ],
    )
  }

  function confirmRemoveFriend(friendshipId: string, displayName: string) {
    Alert.alert(
      t("friends.remove_confirmation_title"),
      t("friends.remove_confirmation_description", { name: displayName }),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("friends.remove_action"),
          style: "destructive",
          onPress: () => handleRemoveFriend.mutate({ friendshipId }),
        },
      ],
    )
  }

  const data = friendsQuery.data
  const sections: FriendsSection[] = data
    ? [
        {
          key: "requests",
          title: t("friends.requests_section_title"),
          color: "blue",
          count: data.friendRequests.length,
          data: data.friendRequests.length
            ? data.friendRequests.map((request) => ({
                type: "request" as const,
                request,
              }))
            : [{ type: "empty" as const, kind: "requests" as const }],
        },
        {
          key: "friends",
          title: t("friends.list_section_title"),
          color: "green",
          count: data.friends.length,
          data: data.friends.length
            ? data.friends.map((friend) => ({
                type: "friend" as const,
                friend,
              }))
            : [{ type: "empty" as const, kind: "friends" as const }],
        },
      ]
    : []

  return (
    <View style={styles.screen}>
      <ScrollAway
        renderContent={() => (
          <FloatingActionButton
            accessibilityLabel={t("friends.add_friend_action")}
            onPress={() => router.push("/(app)/(tabs)/friends/add")}
            renderIcon={({ color, size }) => (
              <SymbolView
                name={icons.addFriend}
                size={size}
                tintColor={color}
                style={{ left: -1, top: 1 }}
              />
            )}
          />
        )}
      >
        {({ onScroll, SectionList }) => (
          <SectionList<FriendsListItem, FriendsSection>
            style={styles.list}
            contentContainerStyle={[
              styles.content,
              { paddingTop: headerHeight, paddingBottom: insets.bottom + 24 },
            ]}
            sections={sections}
            onScroll={onScroll}
            keyExtractor={(item: FriendsListItem) => {
              if (item.type === "request")
                return `request-${item.request.id ?? item.request.requesterId}`
              if (item.type === "friend") return `friend-${item.friend.uid}`
              return `empty-${item.kind}`
            }}
            renderItem={({ item }: { item: FriendsListItem }) => {
              if (item.type === "empty") {
                return <FriendEmptyState kind={item.kind} />
              }

              return (
                <View style={styles.itemContainer}>
                  {item.type === "request" ? (
                    <FriendRequestCard
                      request={item.request}
                      accepting={
                        handleRequestRespond.isPending &&
                        handleRequestRespond.variables?.requestId ===
                          (item.request.id ?? item.request.requesterId) &&
                        handleRequestRespond.variables.action === "accept"
                      }
                      ignoring={
                        handleRequestRespond.isPending &&
                        handleRequestRespond.variables?.requestId ===
                          (item.request.id ?? item.request.requesterId) &&
                        handleRequestRespond.variables.action === "ignore"
                      }
                      onAccept={() =>
                        handleRequestRespond.mutate({
                          requestId:
                            item.request.id ?? item.request.requesterId,
                          action: "accept",
                        })
                      }
                      onIgnore={() =>
                        confirmIgnoreRequest(
                          item.request.id ?? item.request.requesterId,
                        )
                      }
                    />
                  ) : (
                    <FriendListCard
                      friend={item.friend}
                      loading={
                        handleRemoveFriend.isPending &&
                        handleRemoveFriend.variables?.friendshipId ===
                          item.friend.friendshipId
                      }
                      onRemove={() =>
                        item.friend.friendshipId &&
                        confirmRemoveFriend(
                          item.friend.friendshipId,
                          item.friend.displayName,
                        )
                      }
                    />
                  )}
                </View>
              )
            }}
            renderSectionHeader={({ section }: { section: FriendsSection }) => (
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
              <>
                <View style={{ padding: 16 }}>
                  <YourFriendCode friendCode={profile?.friendCode} />
                </View>

                {friendsQuery.error && (
                  <View style={{ padding: 16 }}>
                    <StatusMessage
                      title={t("friends.list_error_title")}
                      detail={formatAuthError(friendsQuery.error)}
                      tone="error"
                    />
                  </View>
                )}

                {friendsQuery.isPending && (
                  <View style={{ padding: 16 }}>
                    <StatusMessage
                      title={t("friends.list_loading_title")}
                      detail={t("friends.list_loading_detail")}
                    />
                  </View>
                )}
              </>
            }
            initialNumToRender={8}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing || friendsQuery.isRefetching}
                onRefresh={() => void refreshFriends()}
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
  itemContainer: {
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
