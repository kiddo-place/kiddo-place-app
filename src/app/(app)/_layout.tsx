import { Stack } from "expo-router"
import { useTranslation } from "react-i18next"

import { useLocation } from "@/data/location"
import { useMapboxAccessToken } from "@/data/mapbox"

export default function AppLayout() {
  const { t } = useTranslation()
  useMapboxAccessToken()

  // preload current location before navigating to the check-in screen
  // so it immediately shows the current location instead of having to load it first
  useLocation({ enabled: true })

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false,
          title: t("feed.list_title"),
        }}
      />
      <Stack.Screen
        name="check-in"
        options={{ title: t("check_in.screen_title") }}
      />
    </Stack>
  )
}
