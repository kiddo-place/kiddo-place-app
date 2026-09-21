import { useMutation } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import { Alert, StyleSheet, View } from "react-native"

import { logoutSession } from "@/data/session"
import { unregisterCurrentDeviceInstallation } from "@/lib/push-notifications"

import { AppButton } from "../app-button"
import { AuthBrand } from "../auth/auth-brand"
import { StepIndicator } from "../step-indicator"

export function OnboardingHeader({ step }: { step: number }) {
  const { t } = useTranslation()

  const abortSignUp = useMutation({
    mutationFn: async () => {
      try {
        await unregisterCurrentDeviceInstallation()
      } catch {
        // Signing out should still work if token cleanup is unavailable.
      } finally {
        await logoutSession()
      }
    },
  })

  function handleAbort() {
    Alert.alert(
      t("onboarding.abort_title"),
      t("onboarding.abort_description"),
      [
        {
          text: t("onboarding.abort_cancel_action"),
          style: "cancel",
        },
        {
          text: t("onboarding.abort_confirm_action"),
          style: "destructive",
          onPress: () => abortSignUp.mutate(),
        },
      ],
    )
  }

  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <AuthBrand />
        <AppButton
          title={t("onboarding.abort_action")}
          variant="secondary"
          loading={abortSignUp.isPending}
          onPress={handleAbort}
          style={styles.backButton}
        />
      </View>
      <StepIndicator step={step} total={3} />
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
