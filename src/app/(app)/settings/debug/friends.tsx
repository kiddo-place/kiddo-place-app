import { Stack } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { Alert, SectionList, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import {
  debugFriendCode,
  debugFriendRequests,
  debugFriends,
} from "@/lib/mock-data"
import type { Friend, FriendRequest } from "@/lib/types"
import { FriendCard } from "@/ui/friend-card"
import { FriendRequestCard } from "@/ui/friend-request-card"
import { FriendsIntro } from "@/ui/friends-intro"
import { ListHeader } from "@/ui/list-header"
import { SectionHeading } from "@/ui/section-heading"
import { colors } from "@/ui/theme"

type FriendsPreviewItem =
  | { type: "request"; request: FriendRequest }
  | { type: "friend"; friend: Friend }

type FriendsPreviewSection = {
  title: string
  color: "green" | "blue"
  count: number
  data: FriendsPreviewItem[]
}

export default function DebugFriends() {
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()

  if (!__DEV__) return null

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
      count: debugFriends.length,
      data: debugFriends.map((friend) => ({
        type: "friend" as const,
        friend,
      })),
    },
  ]

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerTitle: "Friends Preview" }} />
      <SectionList<FriendsPreviewItem, FriendsPreviewSection>
        style={styles.list}
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight, paddingBottom: insets.bottom + 24 },
        ]}
        sections={sections}
        keyExtractor={(item) =>
          item.type === "request"
            ? `request-${item.request.requesterId}`
            : `friend-${item.friend.uid}`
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
              <FriendCard
                friend={item.friend}
                onRemove={() =>
                  Alert.alert("Preview only", "Remove is disabled here.")
                }
              />
            )}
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
            intro={<FriendsIntro friendCode={debugFriendCode} />}
            errorTitle="Your circle is taking a break"
            pending={false}
            pendingTitle="Finding your circle"
            pendingDetail="Loading your friends and requests..."
          />
        }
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
