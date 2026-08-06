import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { icons } from "./icons"
import { colors } from "./theme"

export function FriendsIntro({ friendCode }: { friendCode?: string }) {
  const { t } = useTranslation()

  return (
    <View style={styles.intro}>
      <View pointerEvents="none" style={styles.introOrb} />
      <AppText weight="bold" style={styles.title}>
        {t("friends.yourCircle")}
      </AppText>
      <AppText style={styles.subtitle}>
        {t("friends.yourCircleDescription")}
      </AppText>

      <View style={styles.codePanel}>
        <View style={styles.codeLabelRow}>
          <SymbolView name={icons.code} size={15} tintColor={colors.yellow} />
          <AppText weight="semibold" style={styles.codeLabel}>
            {t("friends.friendCode")}
          </AppText>
        </View>
        <AppText style={styles.code} selectable>
          {(friendCode || "------").split("").map((char, i) => (
            <AppText key={i} weight="bold">
              {char}
            </AppText>
          ))}
        </AppText>
        <AppText style={styles.codeHint}>
          {t("friends.friendCodeDescription")}
        </AppText>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  intro: {
    overflow: "hidden",
    padding: 18,
    borderBottomWidth: 1,
    borderColor: "#3DDCFF26",
    backgroundColor: "#3DDCFF0A",
    boxShadow: "0 12px 28px 0 #0000001A",
  },
  introOrb: {
    position: "absolute",
    top: -105,
    right: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "#3DDCFF14",
  },
  title: {
    color: colors.white,
    fontSize: 30,
    lineHeight: 38,
  },
  subtitle: {
    maxWidth: 340,
    marginTop: 5,
    color: "#AAB8D0",
    fontSize: 16,
    lineHeight: 23,
  },
  codePanel: {
    marginTop: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#FFC93D35",
    borderRadius: 18,
    borderTopLeftRadius: 6,
    backgroundColor: "#FFC93D0D",
  },
  codeLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  codeLabel: {
    color: "#FFD970",
    fontSize: 10,
    letterSpacing: 1,
  },
  code: {
    marginTop: 5,
    color: colors.white,
    fontSize: 30,
    letterSpacing: 5,
  },
  codeHint: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
})
