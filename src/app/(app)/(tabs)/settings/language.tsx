import { useMutation } from "@tanstack/react-query"
import { useHeaderHeight } from "expo-router/react-navigation"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import {
  changeAppLanguage,
  changeAppLocale,
  getDeviceLocale,
  normalizeLocale,
  type AppLanguage,
  type AppLocale,
} from "@/i18n"
import { formatAuthError } from "@/lib/auth"
import { updateProfile } from "@/lib/data"
import { useAuth } from "@/providers/auth-provider"
import { AppText } from "@/ui/app-text"
import { colors } from "@/ui/theme"

const locales: AppLanguage[] = ["en", "de", "cimode"]

export default function Language() {
  const { t, i18n } = useTranslation()
  const { profile, refreshProfile } = useAuth()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()
  const [selectedLocale, setSelectedLocale] = useState<AppLanguage>(() =>
    i18n.language === "cimode"
      ? "cimode"
      : normalizeLocale(profile?.locale ?? getDeviceLocale()),
  )

  const saveLocale = useMutation({
    mutationFn: async (locale: AppLocale) => {
      if (!profile) throw new Error("Profile is not available.")
      await changeAppLocale(locale)
      return updateProfile({
        displayName: profile.displayName,
        children: profile.children,
        locale,
      })
    },
    onSuccess: async () => {
      await refreshProfile()
    },
    onError: (error, locale) => {
      const previousLocale = locale === "de" ? "en" : "de"
      setSelectedLocale(previousLocale)
      void changeAppLocale(previousLocale)
      Alert.alert(t("errors.profile_update_failed"), formatAuthError(error))
    },
  })

  async function selectLocale(locale: AppLanguage) {
    if (locale === selectedLocale || saveLocale.isPending) return
    setSelectedLocale(locale)
    if (locale === "cimode") {
      await changeAppLanguage(locale)
      return
    }
    saveLocale.mutate(locale)
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + 16,
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 32,
        }}
      >
        <AppText style={styles.description}>
          {t("settings.language_description")}
        </AppText>
        <View style={styles.options}>
          {locales.map((locale) => {
            const selected = selectedLocale === locale
            const saving =
              saveLocale.isPending && saveLocale.variables === locale
            const label = {
              en: t("settings.language_english"),
              de: t("settings.language_german"),
              cimode: "i18n keys",
            }[locale]

            return (
              <Pressable
                key={locale}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={label}
                disabled={saveLocale.isPending}
                onPress={() => void selectLocale(locale)}
                style={({ pressed }) => [
                  styles.option,
                  selected && styles.selectedOption,
                  pressed && styles.pressedOption,
                ]}
              >
                <AppText weight="semibold" style={styles.optionLabel}>
                  {label}
                </AppText>
                {saving ? (
                  <ActivityIndicator color={colors.cyan} />
                ) : (
                  <View
                    style={[styles.radio, selected && styles.selectedRadio]}
                  >
                    {selected && <View style={styles.radioDot} />}
                  </View>
                )}
              </Pressable>
            )
          })}
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  description: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 21,
  },
  options: {
    gap: 10,
    marginTop: 20,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 66,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#FFFFFF1C",
    borderRadius: 18,
    backgroundColor: "#FFFFFF08",
  },
  selectedOption: {
    borderColor: "#3DDCFF55",
    backgroundColor: "#3DDCFF0D",
  },
  pressedOption: {
    opacity: 0.78,
  },
  optionLabel: {
    color: colors.white,
    fontSize: 16,
  },
  radio: {
    alignItems: "center",
    justifyContent: "center",
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: "#FFFFFF45",
    borderRadius: 12,
  },
  selectedRadio: {
    borderColor: colors.cyan,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.cyan,
  },
})
