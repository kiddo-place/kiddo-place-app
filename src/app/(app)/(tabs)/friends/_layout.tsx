import { Stack } from "expo-router"
import { useTranslation } from "react-i18next"

import { AppText } from "@/ui/app-text"
import { HeaderBackground } from "@/ui/header-background"

export default function FriendsLayout() {
  const { t } = useTranslation()

  return (
    <Stack
      screenOptions={{
        title: t("friends.list_title"),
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
          title: t("friends.add_friend_action"),
        }}
      />
    </Stack>
  )
}

function HeaderTitle() {
  const { t } = useTranslation()

  return (
    <AppText weight="semibold" style={{ fontSize: 18 }}>
      {t("friends.list_title")}
    </AppText>
  )
}
