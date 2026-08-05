import { Alert, StyleSheet, View } from "react-native"

import { firebaseAuth } from "@/lib/firebase"
import { unregisterCurrentDeviceToken } from "@/lib/push-notifications"

import { AppButton } from "./app-button"
import { AuthBrand } from "./auth-brand"
import { StepIndicator } from "./step-indicator"

export function OnboardingHeader({ step }: { step: number }) {
  function handleAbort() {
    Alert.alert(
      "Abort sign up?",
      "Your account will not be created. You can sign up again if you want.",
      [
        {
          text: "No, continue",
          style: "cancel",
        },
        {
          text: "Yes, abort",
          style: "destructive",
          onPress: () => void abortSignUp(),
        },
      ],
    )
  }

  async function abortSignUp() {
    try {
      await unregisterCurrentDeviceToken()
    } catch {
      // Signing out should still work if token cleanup is unavailable.
    } finally {
      await firebaseAuth.signOut()
    }
  }

  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <AuthBrand />
        <AppButton
          title="Abort"
          variant="secondary"
          onPress={handleAbort}
          style={styles.backButton}
        />
      </View>
      <StepIndicator step={step} total={2} />
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    gap: 19,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  backButton: {
    minHeight: 42,
    paddingHorizontal: 13,
    borderRadius: 13,
  },
})
