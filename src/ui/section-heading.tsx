import type { ReactNode } from "react"
import { StyleSheet, View } from "react-native"

import { AppText } from "./app-text"
import { FeedDot } from "./feed-dot"
import { colors } from "./theme"

export function SectionHeading({
  label,
  color,
  count,
  action,
}: {
  label: string
  color?: "green" | "blue"
  count?: number
  action?: ReactNode
}) {
  return (
    <View style={styles.heading}>
      <View style={styles.label}>
        {color && <FeedDot color={color} />}
        <AppText weight="semibold" style={styles.title}>
          {label}
        </AppText>
      </View>
      {action ??
        (count !== undefined && (
          <View
            style={[
              styles.countPill,
              color === "blue" ? styles.blueCount : styles.greenCount,
            ]}
          >
            <AppText
              weight="semibold"
              style={[
                styles.countText,
                color === "blue" && styles.blueCountText,
              ]}
            >
              {count}
            </AppText>
          </View>
        ))}
    </View>
  )
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 26,
  },
  label: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  title: {
    color: colors.white,
    fontSize: 19,
  },
  countPill: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 27,
    height: 27,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  greenCount: {
    backgroundColor: "#6FDC3D18",
  },
  blueCount: {
    backgroundColor: "#3DDCFF18",
  },
  countText: {
    color: colors.limeLight,
    fontSize: 13,
  },
  blueCountText: {
    color: colors.cyanLight,
  },
})
