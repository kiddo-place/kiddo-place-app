import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { AppText } from "../app-text"
import { Dot } from "../dot"
import { colors } from "../theme"

export function FeedStatusPill({ active }: { active: boolean }) {
  const { t } = useTranslation()

  return (
    <View style={[styles.pill, active ? styles.live : styles.past]}>
      {active && <Dot color="green" size="sm" />}
      <AppText
        weight="semibold"
        style={[styles.text, !active && styles.pastText]}
      >
        {active ? t("feed.active_status") : t("feed.ended_status")}
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  live: {
    backgroundColor: "#6FDC3D1A",
  },
  past: {
    backgroundColor: "#FFFFFF12",
  },
  text: {
    color: colors.limeLight,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  pastText: {
    color: colors.muted,
  },
})
