import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { AppButton } from "../app-button"
import { AppText } from "../app-text"
import { icons } from "../icons"
import { colors } from "../theme"

export function FeedUpdateBanner({
  isPending,
  isDownloading,
  isRestarting,
  onInstall,
  onDismiss,
}: {
  isPending: boolean
  isDownloading: boolean
  isRestarting: boolean
  onInstall: () => void
  onDismiss: () => void
}) {
  const { t } = useTranslation()
  const isBusy = isDownloading || isRestarting

  return (
    <View style={styles.banner}>
      <View style={styles.header}>
        <View style={styles.icon}>
          <SymbolView name={icons.update} size={24} tintColor={colors.lime} />
        </View>
        <View style={styles.copy}>
          <AppText weight="semibold" style={styles.title}>
            {t(
              isPending
                ? "feed.update_ready_title"
                : "feed.update_available_title",
            )}
          </AppText>
          <AppText style={styles.description}>
            {t(
              isPending
                ? "feed.update_ready_description"
                : "feed.update_available_description",
            )}
          </AppText>
        </View>
      </View>

      <View style={styles.actions}>
        <View style={styles.actionSlot}>
          <AppButton
            title={t(
              isPending
                ? "feed.update_restart_action"
                : "feed.update_download_action",
            )}
            loading={isBusy}
            onPress={onInstall}
          />
        </View>
        <View style={styles.actionSlot}>
          <AppButton
            title={t("feed.update_dismiss_action")}
            variant="secondary"
            disabled={isBusy}
            onPress={onDismiss}
          />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    padding: 16,
    borderWidth: 1,
    borderColor: "#6FDC3D55",
    borderRadius: 22,
    backgroundColor: "#6FDC3D0D",
    boxShadow: "0 8px 18px 0 #6FDC3D14",
  },
  header: {
    flexDirection: "row",
    gap: 12,
  },
  icon: {
    alignItems: "center",
    justifyContent: "center",
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "#6FDC3D1A",
  },
  copy: {
    flex: 1,
  },
  title: {
    color: colors.white,
    fontSize: 17,
  },
  description: {
    marginTop: 4,
    color: colors.soft,
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  actionSlot: {
    flex: 1,
  },
})
