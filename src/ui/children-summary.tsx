import { SymbolView } from "expo-symbols"
import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { icons } from "./icons"
import { colors } from "./theme"

export function ChildrenSummary({
  names,
  color = "green",
}: {
  names: string[]
  color?: "green" | "blue"
}) {
  const { t } = useTranslation()
  if (!names.length) return null

  const accent = color === "blue" ? colors.cyan : colors.lime
  const labelColor = color === "blue" ? colors.cyanLight : colors.limeLight

  return (
    <View style={styles.summary}>
      <View style={[styles.rail, { backgroundColor: accent }]} />
      <View style={styles.copy}>
        <View style={styles.labelRow}>
          <SymbolView name={icons.children} size={15} tintColor={accent} />
          <AppText
            weight="semibold"
            style={[styles.label, { color: labelColor }]}
          >
            {t("profile.with")}
          </AppText>
        </View>
        <AppText weight="medium" style={styles.names}>
          {names.join(", ")}
        </AppText>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  summary: {
    flexDirection: "row",
    gap: 11,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#FFFFFF0F",
  },
  rail: {
    width: 3,
    minHeight: 36,
    borderRadius: 2,
  },
  copy: {
    flex: 1,
    gap: 3,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  label: {
    fontSize: 11,
    letterSpacing: 1,
  },
  names: {
    color: colors.soft,
    fontSize: 16,
    lineHeight: 22,
  },
})
