import { Stack } from "expo-router"
import { useTranslation } from "react-i18next"
import { Text } from "react-native"

import { AppText } from "@/ui/app-text"
import { HeaderBackground } from "@/ui/header-background"

export default function FeedLayout() {
  const { t } = useTranslation()

  return (
    <Stack
      screenOptions={{
        title: t("feed.list_title"),
        headerTitle: () => <HeaderTitle />,
        headerTitleAlign: "center",
        headerTransparent: true,
        headerBackground: () => <HeaderBackground />,
      }}
    />
  )
}

function HeaderTitle() {
  return (
    <AppText weight="semibold" style={{ fontSize: 18 }}>
      <Text style={{ color: "#3DDCFF" }}>kiddo</Text>
      <Text style={{ color: "#FFC93D" }}>.</Text>
      <Text style={{ color: "#6FDC3D" }}>place</Text>
    </AppText>
  )
}
