import { useMutation } from "@tanstack/react-query"
import * as Application from "expo-application"
import { useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { SymbolView, type SymbolViewProps } from "expo-symbols"
import * as Updates from "expo-updates"
import { useTranslation } from "react-i18next"
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  SectionList,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { logoutSession, useSession } from "@/data/session"
import { unregisterCurrentDeviceInstallation } from "@/lib/push-notifications"
import { AppText } from "@/ui/app-text"
import { colors } from "@/ui/theme"

type SettingItem = {
  label: string
  icon: SymbolViewProps["name"]
  onPress: () => void
  destructive?: boolean
  chevron?: boolean
  loading?: boolean
}

const chevronIcon = {
  ios: "chevron.right",
  android: "chevron_right",
  web: "chevron_right",
} satisfies SymbolViewProps["name"]

const debugIcon = {
  ios: "ladybug.fill",
  android: "bug_report",
  web: "bug_report",
} satisfies SymbolViewProps["name"]

export default function Settings() {
  const { t } = useTranslation()
  const router = useRouter()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()
  const sessionQuery = useSession()
  const updateId = Updates.updateId

  const signOut = useMutation({
    mutationFn: async () => {
      await unregisterCurrentDeviceInstallation().catch((error) => {
        console.error(error)
        /* intentionally left blank. TODO fix in the future */
      })
      await logoutSession()
    },
    onSuccess: async () => {
      await sessionQuery.refetch()
      router.navigate("/(sign-in)")
    },
  })

  const sections: { title: string; data: SettingItem[] }[] = [
    {
      title: t("settings.account"),
      data: [
        {
          label: t("settings.profile_label"),
          icon: {
            ios: "person.crop.circle",
            android: "person",
            web: "person",
          },
          onPress: () => router.navigate("/(app)/(tabs)/settings/profile"),
          chevron: true,
        },
        {
          label: t("settings.language_label"),
          icon: {
            ios: "globe",
            android: "language",
            web: "language",
          },
          onPress: () => router.navigate("/(app)/(tabs)/settings/language"),
          chevron: true,
        },
        {
          label: t("settings.account_label"),
          icon: {
            ios: "checkmark.shield.fill",
            android: "verified_user",
            web: "verified_user",
          },
          onPress: () => router.navigate("/(app)/(tabs)/settings/account"),
          chevron: true,
        },
        {
          label: t("settings.sign_out_action"),
          icon: {
            ios: "rectangle.portrait.and.arrow.right",
            android: "logout",
            web: "logout",
          },
          onPress: () =>
            Alert.alert(
              t("settings.sign_out_title"),
              t("settings.sign_out_description"),
              [
                {
                  text: t("common.cancel"),
                  style: "cancel",
                },
                {
                  text: t("settings.sign_out_action"),
                  style: "destructive",
                  onPress: () => signOut.mutate(),
                },
              ],
            ),
          destructive: true,
          loading: signOut.isPending,
        },
      ],
    },
    {
      title: t("settings.about"),
      data: [
        {
          label: t("settings.contact"),
          icon: {
            ios: "envelope",
            android: "mail",
            web: "mail",
          },
          onPress: () => void Linking.openURL("mailto:kontakt@kiddo.place"),
        },
      ],
    },
    ...(__DEV__
      ? [
          {
            title: t("settings.developer"),
            data: [
              {
                label: t("settings.debug"),
                icon: debugIcon,
                onPress: () => router.navigate("/(app)/(tabs)/settings/debug"),
                chevron: true,
              },
            ],
          },
        ]
      : []),
  ]

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.label}
        contentContainerStyle={{
          paddingTop: headerHeight + 16,
          paddingHorizontal: 16,
          // Native tabs can overlay content on iOS devices with no bottom inset.
          paddingBottom: insets.bottom + 96,
        }}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <AppText weight="semibold" style={{ fontSize: 17 }}>
            {section.title}
          </AppText>
        )}
        renderItem={({ item }) => <SettingsRow item={item} />}
        SectionSeparatorComponent={() => <View style={{ height: 16 }} />}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListFooterComponent={
          <View
            style={{
              alignItems: "center",
              gap: 4,
              marginTop: 24,
            }}
          >
            <AppText style={{ color: colors.muted, fontSize: 13 }}>
              {t("settings.app_credit")}
            </AppText>
            <AppText style={{ color: colors.muted, fontSize: 12 }}>
              {t("settings.version", {
                version:
                  Application.nativeApplicationVersion ??
                  t("settings.unknown_version"),
                build:
                  Application.nativeBuildVersion ??
                  t("settings.unknown_version"),
                update: updateId
                  ? `${updateId.slice(0, 3)}-${updateId.slice(-5)}`
                  : t("settings.unknown_version"),
              })}
            </AppText>
          </View>
        }
      />
    </View>
  )
}

function SettingsRow({ item }: { item: SettingItem }) {
  const tintColor = item.destructive ? "#FF7A8A" : colors.white

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityState={{ busy: item.loading, disabled: item.loading }}
      disabled={item.loading}
      onPress={item.onPress}
      style={({ pressed }) => [
        {
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          minHeight: 66,
          paddingHorizontal: 12,
          borderRadius: 18,
          backgroundColor: pressed ? "#FFFFFF14" : "#FFFFFF08",
          transform: pressed ? [{ scale: 0.99 }] : [],
        },
      ]}
    >
      <View
        style={{
          alignItems: "center",
          justifyContent: "center",
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: item.destructive ? "#FF7A8A18" : "#3DDCFF18",
        }}
      >
        <SymbolView name={item.icon} size={20} tintColor={tintColor} />
      </View>
      <AppText
        weight="medium"
        style={{
          flex: 1,
          color: item.destructive ? "#FF9AA6" : colors.white,
          fontSize: 16,
        }}
      >
        {item.label}
      </AppText>
      {item.loading ? (
        <ActivityIndicator color={tintColor} />
      ) : item.chevron ? (
        <SymbolView name={chevronIcon} size={18} tintColor="#8B98B2" />
      ) : null}
    </Pressable>
  )
}
