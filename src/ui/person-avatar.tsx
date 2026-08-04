import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { colors } from "./theme"

export function PersonAvatar({
  displayName,
  color = "blue",
}: {
  displayName: string
  color?: "green" | "blue"
}) {
  return (
    <View
      style={[styles.avatar, color === "green" ? styles.green : styles.blue]}
    >
      <AppText weight="bold" style={styles.text}>
        {getInitials(displayName)}
      </AppText>
    </View>
  )
}

function getInitials(displayName: string) {
  const parts = displayName.trim().split(/\s+/).filter(Boolean)
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  )
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
  },
  blue: {
    borderColor: "#3DDCFF40",
    backgroundColor: "#3DDCFF1C",
  },
  green: {
    borderColor: "#6FDC3D4D",
    backgroundColor: "#6FDC3D1C",
  },
  text: {
    color: colors.white,
    fontSize: 17,
  },
})
