import { Stack } from "expo-router"
import { useTranslation } from "react-i18next"

import { useMapboxAccessToken } from "@/data/mapbox"

export default function AppLayout() {
  const { t } = useTranslation()
  useMapboxAccessToken()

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
