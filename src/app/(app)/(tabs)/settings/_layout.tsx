import { Stack } from "expo-router"
import { useTranslation } from "react-i18next"
import { Text } from "react-native"

import { AppText } from "@/ui/app-text"
import { HeaderBackground } from "@/ui/header-background"

export default function SettingsLayout() {
  const { t } = useTranslation()

  return (
    <Stack
      screenOptions={{
        headerTitle: () => <HeaderTitle title={t("settings.settings")} />,
        headerTitleAlign: "center",
        headerTransparent: true,
        headerBackButtonDisplayMode: "minimal",
        headerBackground: () => <HeaderBackground />,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen
        name="language"
        options={{
          headerTitle: () => <HeaderTitle title={t("settings.language")} />,
        }}
      />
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

function HeaderTitle({ title }: { title: string }) {
  return (
    <AppText weight="semibold" style={{ fontSize: 18 }}>
      <Text style={{ color: "#3DDCFF" }}>kiddo</Text>
      <Text style={{ color: "#FFC93D" }}>.</Text>
      <Text style={{ color: "#6FDC3D" }}>place</Text> {title}
    </AppText>
  )
}
