import { Stack } from "expo-router"
import { useTranslation } from "react-i18next"

import { AppText } from "@/ui/app-text"
import { HeaderBackground } from "@/ui/header-background"

export default function SettingsLayout() {
  const { t } = useTranslation()

  return (
    <Stack
      screenOptions={{
        title: t("settings.screen_title"),
        headerTitle: () => <HeaderTitle title={t("settings.screen_title")} />,
        headerTitleAlign: "center",
        headerTransparent: true,
        headerBackButtonDisplayMode: "minimal",
        headerBackground: () => <HeaderBackground />,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen
        name="account"
        options={{
          title: t("settings.account_label"),
          headerTitle: () => (
            <HeaderTitle title={t("settings.account_label")} />
          ),
        }}
      />
      <Stack.Screen
        name="delete-account"
        options={{
          title: t("settings.delete_account_title"),
          headerTitle: () => (
            <HeaderTitle title={t("settings.delete_account_title")} />
          ),
        }}
      />
      <Stack.Screen
        name="profile"
        options={{
          title: t("settings.profile_label"),
          headerTitle: () => (
            <HeaderTitle title={t("settings.profile_label")} />
          ),
        }}
      />
      <Stack.Screen
        name="language"
        options={{
          title: t("settings.language_label"),
          headerTitle: () => (
            <HeaderTitle title={t("settings.language_label")} />
          ),
        }}
      />
      <Stack.Screen
        name="debug"
        options={{ headerShown: false, title: "Debug" }}
      />
    </Stack>
  )
}

function HeaderTitle({ title }: { title: string }) {
  return (
    <AppText weight="semibold" style={{ fontSize: 18 }}>
      {title}
    </AppText>
  )
}
