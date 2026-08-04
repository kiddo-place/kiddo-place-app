import { StyleSheet, View } from "react-native"

import { AuthBrand } from "./auth-brand"
import { StepIndicator } from "./step-indicator"

export function OnboardingHeader({ step }: { step: number }) {
  return (
    <View style={styles.header}>
      <AuthBrand />
      <StepIndicator step={step} total={2} />
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    gap: 19,
  },
})
