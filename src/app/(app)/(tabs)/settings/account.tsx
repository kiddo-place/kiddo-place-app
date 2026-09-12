import { useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { useTranslation } from "react-i18next"
import { ScrollView, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { colors } from "@/ui/theme"

export default function Account() {
  const { t } = useTranslation()
  const router = useRouter()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + 16, paddingBottom: insets.bottom + 32 },
        ]}
      >
        <View style={styles.heading}>
          <AppText weight="bold" style={styles.title}>
            {t("settings.account_label")}
          </AppText>
          <AppText style={styles.description}>
            {t("settings.account_description")}
          </AppText>
        </View>

        <AppButton
          title={t("settings.account_delete_account")}
          variant="danger"
          onPress={() =>
            router.navigate("/(app)/(tabs)/settings/delete-account")
          }
        />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: 24,
    paddingHorizontal: 16,
  },
  heading: {
    gap: 8,
  },
  title: {
    color: colors.white,
    fontSize: 28,
  },
  description: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
  },
})
