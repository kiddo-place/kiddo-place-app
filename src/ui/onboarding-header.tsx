import { useTranslation } from "react-i18next"
import { Alert, StyleSheet, View } from "react-native"

import { firebaseAuth } from "@/lib/firebase"
import { unregisterCurrentDeviceToken } from "@/lib/push-notifications"

import { AppButton } from "./app-button"
import { AuthBrand } from "./auth-brand"
import { StepIndicator } from "./step-indicator"

export function OnboardingHeader({ step }: { step: number }) {
  const { t } = useTranslation()

  function handleAbort() {
    Alert.alert(t("onboarding.abortTitle"), t("onboarding.abortMessage"), [
      {
        text: t("onboarding.noContinue"),
        style: "cancel",
      },
      {
        text: t("onboarding.yesAbort"),
        style: "destructive",
        onPress: () => void abortSignUp(),
      },
    ])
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
          title={t("onboarding.abort")}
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
