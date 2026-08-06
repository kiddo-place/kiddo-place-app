import { Stack } from "expo-router"
import { useTranslation } from "react-i18next"
import { Text } from "react-native"

import { AppText } from "@/ui/app-text"
import { HeaderBackground } from "@/ui/header-background"

export default function FriendsLayout() {
  return (
    <Stack
      screenOptions={{
        headerTitle: () => <HeaderTitle />,
        headerTitleAlign: "center",
        headerTransparent: true,
        headerBackground: () => <HeaderBackground />,
      }}
    >
      <Stack.Screen name="index" />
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
  const { t } = useTranslation()

  return (
    <AppText weight="semibold" style={{ fontSize: 18 }}>
      <Text style={{ color: "#3DDCFF" }}>kiddo</Text>
      <Text style={{ color: "#FFC93D" }}>.</Text>
      <Text style={{ color: "#6FDC3D" }}>place</Text> {t("friends.header")}
    </AppText>
  )
}
