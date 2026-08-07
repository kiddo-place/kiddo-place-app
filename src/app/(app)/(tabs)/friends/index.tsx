import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, RefreshControl, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useFriends } from "@/data/friends"
import { formatAuthError } from "@/lib/auth"
import { removeFriend, respondToFriendRequest } from "@/lib/data"
import type { Friend, FriendRequest } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { FloatingActionButton } from "@/ui/floating-action-button"
import { FriendCard } from "@/ui/friend-card"
import { FriendRequestCard } from "@/ui/friend-request-card"
import { FriendsEmptyState } from "@/ui/friends-empty-state"
import { FriendsYourCode } from "@/ui/friends-your-code"
import { icons } from "@/ui/icons"
import { ScrollAway } from "@/ui/scroll-away"
import { SectionHeading } from "@/ui/section-heading"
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
    mutationFn: (opts: { requesterId: string; action: "accept" | "ignore" }) =>
      respondToFriendRequest(opts.requesterId, opts.action),
    onSuccess: () => friendsQuery.refetch(),
    onError: (error) => {
      Alert.alert(t("errors.couldNotRespond"), formatAuthError(error))
    },
  })

  const handleRemoveFriend = useMutation({
    mutationFn: (opts: { friendId: string }) => removeFriend(opts.friendId),
    onSuccess: () => friendsQuery.refetch(),
    onError: (error) => {
      Alert.alert(t("errors.couldNotRemoveFriend"), formatAuthError(error))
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

  function confirmIgnoreRequest(requesterId: string) {
    Alert.alert(t("friends.ignoreQuestion"), t("friends.ignoreDescription"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.ignore"),
        style: "destructive",
        onPress: () =>
          handleRequestRespond.mutate({ requesterId, action: "ignore" }),
      },
    ])
  }

  function confirmRemoveFriend(friendId: string, displayName: string) {
    Alert.alert(
      t("friends.removeQuestion"),
      t("friends.removeDescription", { name: displayName }),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("friends.remove"),
          style: "destructive",
          onPress: () => handleRemoveFriend.mutate({ friendId }),
        },
      ],
    )
  }

  const data = friendsQuery.data
  const sections: FriendsSection[] = data
    ? [
        {
          key: "requests",
          title: t("friends.friendRequests"),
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
          title: t("friends.yourFriends"),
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
            accessibilityLabel={t("friends.addFriend")}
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
                return `request-${item.request.requesterId}`
              if (item.type === "friend") return `friend-${item.friend.uid}`
              return `empty-${item.kind}`
            }}
            renderItem={({ item }: { item: FriendsListItem }) => {
              if (item.type === "empty") {
                return <FriendsEmptyState kind={item.kind} />
              }

              return (
                <View style={styles.itemContainer}>
                  {item.type === "request" ? (
                    <FriendRequestCard
                      request={item.request}
                      onAccept={() =>
                        handleRequestRespond.mutate({
                          requesterId: item.request.requesterId,
                          action: "accept",
                        })
                      }
                      onIgnore={() =>
                        confirmIgnoreRequest(item.request.requesterId)
                      }
                    />
                  ) : (
                    <FriendCard
                      friend={item.friend}
                      onRemove={() =>
                        confirmRemoveFriend(
                          item.friend.uid,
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
                <View style={{ padding: 16 }}>
                  <FriendsYourCode friendCode={profile?.friendCode} />
                </View>

                {friendsQuery.error && (
                  <View style={{ padding: 16 }}>
                    <StatusMessage
                      title={t("friends.errorTitle")}
                      detail={formatAuthError(friendsQuery.error)}
                      tone="error"
                    />
                  </View>
                )}

                {friendsQuery.isPending && (
                  <View style={{ padding: 16 }}>
                    <StatusMessage
                      title={t("friends.pendingTitle")}
                      detail={t("friends.pendingDetail")}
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
