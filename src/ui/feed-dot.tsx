import { View, StyleSheet } from "react-native"

import { colors } from "./theme"

export function FeedDot({
  color,
  size = "md",
}: {
  color: "green" | "blue"
  size?: "sm" | "md"
}) {
  const hex = {
    green: colors.lime,
    blue: colors.cyan,
  }[color]
  const px = {
    sm: 6,
    md: 7,
  }[size]

  return (
    <View
      style={[styles.dot, { width: px, height: px, backgroundColor: hex }]}
    />
  )
}

const styles = StyleSheet.create({
  dot: {
    borderRadius: 999,
  },
})
