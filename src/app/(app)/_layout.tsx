import { NativeTabs } from "expo-router/unstable-native-tabs"
import { Platform } from "react-native"

import { colors } from "@/ui/theme"

export default function AppLayout() {
  const android = Platform.OS === "android"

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
        <NativeTabs.Trigger.Label>Feed</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="friends">
        <NativeTabs.Trigger.Icon sf="person.3.fill" md="group" />
        <NativeTabs.Trigger.Label>Friends</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Icon sf="gear" md="settings" />
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="check-in" role="search">
        <NativeTabs.Trigger.Icon sf="location.fill" md="location_on" />
        <NativeTabs.Trigger.Label>Check In</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
