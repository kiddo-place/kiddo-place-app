import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { colors } from "./theme"

export function StatusMessage({
  title,
  detail,
  tone = "default",
}: {
  title: string
  detail: string
  tone?: "default" | "error"
}) {
  return (
    <View style={[styles.message, tone === "error" && styles.error]}>
      <AppText weight="semibold" style={styles.title}>
        {title}
      </AppText>
      <AppText style={styles.detail}>{detail}</AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  message: {
    padding: 16,
    borderWidth: 1,
    borderColor: "#3DDCFF2B",
    borderRadius: 18,
    backgroundColor: "#3DDCFF09",
  },
  error: {
    borderColor: "#FF7A8A45",
    backgroundColor: "#FF7A8A0D",
  },
  title: {
    color: colors.white,
    fontSize: 16,
  },
  detail: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
})
