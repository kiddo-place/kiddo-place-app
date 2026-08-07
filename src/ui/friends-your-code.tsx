import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { icons } from "./icons"
import { colors } from "./theme"

export function FriendsYourCode({ friendCode }: { friendCode?: string }) {
  const { t } = useTranslation()

  return (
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
  )
}

const styles = StyleSheet.create({
  codePanel: {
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
