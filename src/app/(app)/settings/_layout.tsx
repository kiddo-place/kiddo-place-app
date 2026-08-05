import { Stack } from "expo-router"
import { Text } from "react-native"

import { AppText } from "@/ui/app-text"
import { HeaderBackground } from "@/ui/header-background"

export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerTitle: () => <HeaderTitle />,
        headerTransparent: true,
        headerBackButtonDisplayMode: "minimal",
        headerBackground: () => <HeaderBackground />,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="debug" options={{ headerShown: false }} />
      <Stack.Screen
        name="add"
        options={{
          presentation: "modal",
        }}
      />
    </Stack>
  )
}

function HeaderTitle() {
  return (
    <AppText weight="semibold" style={{ fontSize: 22 }}>
      <Text style={{ color: "#3DDCFF" }}>kiddo</Text>
      <Text style={{ color: "#FFC93D" }}>.</Text>
      <Text style={{ color: "#6FDC3D" }}>place</Text> Settings
    </AppText>
  )
}
