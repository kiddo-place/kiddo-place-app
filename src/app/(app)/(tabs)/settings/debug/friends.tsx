import { Stack } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { Alert, SectionList, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useSession } from "@/data/session"
import type { ApiFriendRequest, ApiFriendship } from "@/lib/models"
import { FriendListCard } from "@/ui/friends/friend-list-card"
import { FriendRequestCard } from "@/ui/friends/friend-request-card"
import { SectionHeader } from "@/ui/section-header"
import { colors } from "@/ui/theme"

import { debugFriendRequests, debugFriendships } from "./data"

type FriendsPreviewItem =
  | { type: "request"; request: ApiFriendRequest }
  | { type: "friendship"; friendship: ApiFriendship }

type FriendsPreviewSection = {
  title: string
  color: "green" | "blue"
  count: number
  data: FriendsPreviewItem[]
}

export default function DebugFriends() {
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()
  const sessionQuery = useSession()

  if (!__DEV__) return null

  const currentUserId = sessionQuery.data?.user?.id
  const friendships = currentUserId
    ? debugFriendships.map((friendship) => ({
        ...friendship,
        recipientId: currentUserId,
      }))
    : []

  const sections: FriendsPreviewSection[] = [
    {
      title: "Friend requests",
      color: "blue",
      count: debugFriendRequests.length,
      data: debugFriendRequests.map((request) => ({
        type: "request" as const,
        request,
      })),
    },
    {
      title: "Your friends",
      color: "green",
      count: friendships.length,
      data: friendships.map((friendship) => ({
        type: "friendship" as const,
        friendship,
      })),
    },
  ]

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{ title: "Friends Preview", headerTitle: "Friends Preview" }}
      />
      <SectionList<FriendsPreviewItem, FriendsPreviewSection>
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight, paddingBottom: insets.bottom + 24 },
        ]}
        sections={sections}
        keyExtractor={(item) =>
          item.type === "request"
            ? `request-${item.request.id}`
            : `friend-${item.friendship.id}`
        }
        renderItem={({ item }) => (
          <View style={styles.itemContainer}>
            {item.type === "request" ? (
              <FriendRequestCard
                request={item.request}
                onAccept={() =>
                  Alert.alert("Preview only", "Accept is disabled here.")
                }
                onIgnore={() =>
                  Alert.alert("Preview only", "Ignore is disabled here.")
                }
              />
            ) : (
              <FriendListCard
                friendship={item.friendship}
                onRemove={() =>
                  Alert.alert("Preview only", "Remove is disabled here.")
                }
              />
            )}
          </View>
        )}
        renderSectionHeader={({ section }) => (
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
