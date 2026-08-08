import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { AppText } from "../app-text"
import { icons } from "../icons"
import { colors } from "../theme"

export function FeedCheckInNote({ note }: { note?: string | null }) {
  const { t } = useTranslation()
  if (!note) return null

  return (
    <View style={styles.note}>
      <View style={styles.noteHeader}>
        <SymbolView name={icons.note} size={15} tintColor={colors.yellow} />
        <AppText weight="semibold" style={styles.noteLabel}>
          {t("feed.note_label")}
        </AppText>
      </View>
      <AppText style={styles.noteText}>{note}</AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  note: {
    padding: 13,
    borderWidth: 1,
    borderColor: "#FFC93D35",
    borderRadius: 16,
    borderTopLeftRadius: 6,
    backgroundColor: "#FFC93D0D",
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  noteLabel: {
    color: "#FFD970",
    fontSize: 10,
    letterSpacing: 1,
  },
  noteText: {
    marginTop: 6,
    color: colors.soft,
    fontSize: 15,
    lineHeight: 22,
  },
})
