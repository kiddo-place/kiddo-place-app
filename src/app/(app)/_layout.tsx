import { NativeTabs } from "expo-router/unstable-native-tabs"
import { useTranslation } from "react-i18next"
import { Platform } from "react-native"

import { useFeed } from "@/data/feed"
import { useFriends } from "@/data/friends"
import { useCheckInReminder } from "@/hooks/use-check-in-reminder"
import { colors } from "@/ui/theme"

export default function AppLayout() {
  const { t } = useTranslation()
  const android = Platform.OS === "android"
  const feedQuery = useFeed()
  const friendsQuery = useFriends()
  const activeCheckinCount =
    (feedQuery.data?.currentUserCheckin ? 1 : 0) +
    (feedQuery.data?.activeFriendCheckins.length ?? 0)
  const friendRequestCount = friendsQuery.data?.friendRequests.length ?? 0

  useCheckInReminder(feedQuery.data?.currentUserCheckin, feedQuery.isSuccess)

  return (
    <NativeTabs
      tabBarRespectsIMEInsets
      backgroundColor={android ? "#111D31" : undefined}
      iconColor={
        android ? { default: colors.muted, selected: colors.white } : undefined
      }
      labelStyle={
        android
          ? {
              default: {
                color: colors.muted,
                fontFamily: "Fredoka_500Medium",
                fontSize: 12,
              },
              selected: {
                color: colors.white,
                fontFamily: "Fredoka_600SemiBold",
                fontSize: 12,
              },
            }
          : undefined
      }
      indicatorColor={android ? "#334863" : undefined}
      rippleColor={android ? "#3DDCFF33" : undefined}
      labelVisibilityMode={android ? "labeled" : undefined}
    >
      <NativeTabs.Trigger name="feed">
        <NativeTabs.Trigger.Label>{t("feed.header")}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
        <NativeTabs.Trigger.Badge hidden={!activeCheckinCount}>
          {activeCheckinCount ? String(activeCheckinCount) : undefined}
        </NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="friends">
        <NativeTabs.Trigger.Icon sf="person.3.fill" md="group" />
        <NativeTabs.Trigger.Label>
          {t("friends.header")}
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Badge hidden={!friendRequestCount}>
          {friendRequestCount ? String(friendRequestCount) : undefined}
        </NativeTabs.Trigger.Badge>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Icon sf="gear" md="settings" />
        <NativeTabs.Trigger.Label>
          {t("settings.settings")}
        </NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="check-in" role="search">
        <NativeTabs.Trigger.Icon sf="location.fill" md="location_on" />
        <NativeTabs.Trigger.Label>
          {t("checkIn.header")}
        </NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
