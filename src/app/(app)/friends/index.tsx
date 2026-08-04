import { useMutation } from "@tanstack/react-query"
import { Stack, useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import {
  Alert,
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useFriends } from "@/data/friends"
import { formatAuthError } from "@/lib/auth"
import { removeFriend, respondToFriendRequest } from "@/lib/data"
import type { Friend, FriendRequest } from "@/lib/types"
import { useAuth } from "@/providers/auth-provider"
import { FriendCard } from "@/ui/friend-card"
import { FriendRequestCard } from "@/ui/friend-request-card"
import { FriendsEmptyState } from "@/ui/friends-empty-state"
import { FriendsIntro } from "@/ui/friends-intro"
import { ListHeader } from "@/ui/list-header"
import { SectionHeading } from "@/ui/section-heading"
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

const addFriendIcon = {
  ios: "person.badge.plus",
  android: "person_add",
  web: "person_add",
} as const

export default function Friends() {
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
      Alert.alert("Could not respond to friend request", formatAuthError(error))
    },
  })

  const handleRemoveFriend = useMutation({
    mutationFn: (opts: { friendId: string }) => removeFriend(opts.friendId),
    onSuccess: () => friendsQuery.refetch(),
    onError: (error) => {
      Alert.alert("Could not remove friend", formatAuthError(error))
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
    Alert.alert(
      "Ignore friend request?",
      "This friend request will be removed. The friend can send you a request again. They won't be notified that you ignored.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Ignore",
          style: "destructive",
          onPress: () =>
            handleRequestRespond.mutate({ requesterId, action: "ignore" }),
        },
      ],
    )
  }

  function confirmRemoveFriend(friendId: string, displayName: string) {
    Alert.alert(
      "Remove friend?",
      `${displayName} will no longer be able to see your check-ins, and you won't see theirs.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove friend",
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
          title: "Friend requests",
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
          title: "Your friends",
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
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add friend"
              hitSlop={8}
              onPress={() => router.push("/(app)/friends/add")}
            >
              <SymbolView
                name={addFriendIcon}
                size={24}
                tintColor={colors.white}
              />
            </Pressable>
          ),
        }}
      />
      <SectionList<FriendsListItem, FriendsSection>
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight, paddingBottom: insets.bottom + 24 },
        ]}
        sections={sections}
        keyExtractor={(item) => {
          if (item.type === "request")
            return `request-${item.request.requesterId}`
          if (item.type === "friend") return `friend-${item.friend.uid}`
          return `empty-${item.kind}`
        }}
        renderItem={({ item }) => {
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
            intro={<FriendsIntro friendCode={profile?.friendCode} />}
            error={
              friendsQuery.error
                ? "We couldn't load your friends right now."
                : undefined
            }
            errorTitle="Your circle is taking a break"
            pending={friendsQuery.isPending}
            pendingTitle="Finding your circle"
            pendingDetail="Loading your friends and requests..."
          />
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
