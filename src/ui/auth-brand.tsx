import { SymbolView } from "expo-symbols"
import { StyleSheet, Text, View } from "react-native"

import { AppText } from "./app-text"
import { icons } from "./icons"
import { colors } from "./theme"

export function AuthBrand() {
  return (
    <View style={styles.brand}>
      <View style={styles.mark}>
        <SymbolView name={icons.people} size={19} tintColor={colors.cyan} />
      </View>
      <View style={styles.copy}>
        <AppText weight="bold" style={styles.wordmark}>
          <Text style={{ color: colors.cyan }}>kiddo</Text>
          <Text style={{ color: colors.yellow }}>.</Text>
          <Text style={{ color: colors.lime }}>place</Text>
        </AppText>
        <AppText style={styles.tagline}>kids play, parents connect</AppText>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  mark: {
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    borderWidth: 1,
    borderColor: "#3DDCFF40",
    borderRadius: 14,
    backgroundColor: "#3DDCFF14",
  },
  copy: {
    gap: 1,
  },
  wordmark: {
    fontSize: 20,
    lineHeight: 24,
  },
  tagline: {
    color: colors.muted,
    fontSize: 12,
    letterSpacing: 0.2,
  },
})
