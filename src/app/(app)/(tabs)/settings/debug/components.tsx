import { Stack } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { ScrollView, View } from "react-native"

import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { FeedEmptyState } from "@/ui/feed/feed-empty-state"
import { FeedUpdateBanner } from "@/ui/feed/feed-update-banner"
import { FeedStatusPill } from "@/ui/feed/status-pill"
import { FriendEmptyState } from "@/ui/friends/friend-empty-state"
import { icons } from "@/ui/icons"
import { SectionHeader } from "@/ui/section-header"
import { StatusMessage } from "@/ui/status-message"
import { colors } from "@/ui/theme"

export default function DebugComponents() {
  const headerHeight = useHeaderHeight()

  if (!__DEV__) return null

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      <Stack.Screen
        options={{
          title: "Component Preview",
          headerTitle: "Component Preview",
        }}
      />
      <ScrollView
        contentContainerStyle={{
          gap: 10,
          paddingHorizontal: 16,
          paddingBottom: 200,
          paddingTop: headerHeight + 16,
        }}
      >
        <AppLabel>Section heading</AppLabel>
        <SectionHeader label="Friends nearby" color="green" count={3} />

        <AppLabel>Status pills</AppLabel>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <FeedStatusPill active />
          <FeedStatusPill active={false} />
        </View>

        <AppLabel>Buttons</AppLabel>
        <View style={{ gap: 10 }}>
          <AppButton
            title="Primary"
            icon={icons.send}
            onPress={() => undefined}
          />
          <AppButton
            title="Secondary"
            variant="secondary"
            onPress={() => undefined}
          />
          <AppButton
            title="Outline"
            variant="outline"
            icon={icons.plus}
            onPress={() => undefined}
          />
          <AppButton
            title="Success outline"
            variant="successOutline"
            icon={icons.checkOut}
            onPress={() => undefined}
          />
          <AppButton
            title="Danger"
            variant="danger"
            icon={icons.remove}
            onPress={() => undefined}
          />
          <AppButton title="Disabled" disabled onPress={() => undefined} />
        </View>

        <AppLabel>Messages</AppLabel>
        <View style={{ gap: 10 }}>
          <StatusMessage
            title="Finding your circle"
            detail="Loading the latest check-ins..."
          />
          <StatusMessage
            title="The feed is taking a break"
            detail="Could not connect to the feed."
            tone="error"
          />
        </View>

        <AppLabel>Feed update banner</AppLabel>
        <View style={{ gap: 10 }}>
          <FeedUpdateBanner
            isPending={false}
            isDownloading={false}
            isRestarting={false}
            onInstall={() => undefined}
            onDismiss={() => undefined}
          />
          <FeedUpdateBanner
            isPending={false}
            isDownloading
            isRestarting={false}
            onInstall={() => undefined}
            onDismiss={() => undefined}
          />
          <FeedUpdateBanner
            isPending
            isDownloading={false}
            isRestarting={false}
            onInstall={() => undefined}
            onDismiss={() => undefined}
          />
          <FeedUpdateBanner
            isPending
            isDownloading={false}
            isRestarting
            onInstall={() => undefined}
            onDismiss={() => undefined}
          />
        </View>

        <AppLabel>Empty state</AppLabel>
        <FeedEmptyState />

        <AppLabel>Friends empty states</AppLabel>
        <View style={{ gap: 10 }}>
          <FriendEmptyState kind="requests" />
          <FriendEmptyState kind="friendships" />
        </View>
      </ScrollView>
    </View>
  )
}

function AppLabel({ children }: { children: string }) {
  return (
    <AppText
      weight="semibold"
      style={{
        marginVertical: 14,
        color: "#8B98B2",
        fontSize: 12,
        letterSpacing: 1,
        textTransform: "uppercase",
      }}
    >
      {children}
    </AppText>
  )
}
