import { Stack } from "expo-router"

import { useMapboxAccessToken } from "@/data/mapbox"

export default function AppLayout() {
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
        }}
      />
      <Stack.Screen name="check-in" />
    </Stack>
  )
}
