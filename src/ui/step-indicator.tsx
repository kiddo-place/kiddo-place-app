import { useTranslation } from "react-i18next"
import { StyleSheet, View } from "react-native"

import { colors } from "./theme"

export function StepIndicator({
  step,
  total,
}: {
  step: number
  total: number
}) {
  const { t } = useTranslation()

  return (
    <View
      accessibilityLabel={t("onboarding.step_label", { step, total })}
      style={styles.container}
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          style={[styles.bar, index < step && styles.activeBar]}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 7,
  },
  bar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#FFFFFF18",
  },
  activeBar: {
    backgroundColor: colors.cyan,
  },
})
