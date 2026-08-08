import { SymbolView } from "expo-symbols"
import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { icons } from "./icons"
import { colors } from "./theme"

export function WithChildren({
  names,
  label,
  color = "green",
}: {
  names: string[]
  label: string
  color?: "green" | "blue"
}) {
  if (!names.length) return null

  const accent = color === "blue" ? colors.cyan : colors.lime
  const labelColor = color === "blue" ? colors.cyanLight : colors.limeLight

  return (
    <View style={styles.container}>
      <View style={[styles.rail, { backgroundColor: accent }]} />
      <View style={styles.copy}>
        <View style={styles.labelRow}>
          <SymbolView name={icons.children} size={15} tintColor={accent} />
          <AppText
            weight="semibold"
            style={[styles.label, { color: labelColor }]}
          >
            {label}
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
  container: {
    flexDirection: "row",
    gap: 11,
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
