import { SymbolView, type SymbolViewProps } from "expo-symbols"
import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { colors } from "./theme"

export function EmptyState({
  icon,
  tintColor = colors.cyan,
  title,
  description,
}: {
  icon: SymbolViewProps["name"]
  tintColor?: string
  title: string
  description: string
}) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.icon}>
        <SymbolView name={icon} size={25} tintColor={tintColor} />
      </View>
      <AppText weight="bold" style={styles.title}>
        {title}
      </AppText>
      <AppText style={styles.text}>{description}</AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  emptyState: {
    alignItems: "center",
    marginHorizontal: 16,
    paddingHorizontal: 24,
    paddingVertical: 32,
    borderWidth: 1,
    borderColor: "#FFFFFF14",
    borderRadius: 23,
    backgroundColor: "#FFFFFF06",
  },
  icon: {
    alignItems: "center",
    justifyContent: "center",
    width: 56,
    height: 56,
    borderRadius: 19,
    backgroundColor: "#3DDCFF14",
  },
  title: {
    marginTop: 15,
    color: colors.white,
    fontSize: 20,
  },
  text: {
    maxWidth: 270,
    marginTop: 6,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
})
