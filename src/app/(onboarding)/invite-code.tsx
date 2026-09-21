import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, StyleSheet, View } from "react-native"

import { validateFriendCode } from "@/data/friendRequests"
import { formatAuthError } from "@/lib/auth"
import { AppText } from "@/ui/app-text"
import { AuthShell } from "@/ui/auth/auth-shell"
import { FriendCodeForm } from "@/ui/friends/friend-code-form"
import { icons } from "@/ui/icons"
import { OnboardingHeader } from "@/ui/onboarding/onboarding-header"
import { colors } from "@/ui/theme"

export default function InviteCode() {
  const { t } = useTranslation()
  const router = useRouter()
  const [code, setCode] = useState("")

  const validateCode = useMutation({
    mutationFn: async (normalizedCode: string) => {
      const { valid } = await validateFriendCode(normalizedCode)

      if (!valid) {
        throw new Error(t("errors.invite_code_validation_failed"))
      }

      return
    },
    onSuccess: (_, normalizedCode) => {
      router.navigate({
        pathname: "/(onboarding)/profile",
        params: { inviteCode: normalizedCode },
      })
    },
    onError: (error) => {
      Alert.alert(
        t("errors.invite_code_validation_failed"),
        formatAuthError(error),
      )
    },
  })

  return (
    <AuthShell>
      <View style={styles.content}>
        <OnboardingHeader step={2} />

        <View style={styles.heading}>
          <AppText weight="bold" style={styles.title}>
            {t("onboarding.join_title")}
          </AppText>
          <AppText style={styles.description}>
            {t("onboarding.join_description")}
          </AppText>
        </View>

        <FriendCodeForm
          code={code}
          horizontalInset={0}
          heading={t("onboarding.invite_code_label")}
          description={t("onboarding.invite_code_description")}
          submitTitle={t("onboarding.continue_action")}
          busy={validateCode.isPending}
          onChangeCode={setCode}
          onSubmit={(value) => validateCode.mutate(value.toUpperCase())}
        />

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <SymbolView name={icons.people} size={20} tintColor={colors.cyan} />
          </View>
          <View style={styles.infoCopy}>
            <AppText weight="semibold" style={styles.infoTitle}>
              {t("onboarding.no_invite")}
            </AppText>
            <AppText style={styles.infoText}>
              {t("onboarding.invite_code_info")}
            </AppText>
          </View>
        </View>
      </View>
    </AuthShell>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "center",
    gap: 25,
  },
  heading: {
    gap: 8,
  },
  title: {
    color: colors.white,
    fontSize: 32,
    lineHeight: 38,
  },
  description: {
    color: "#AAB8D0",
    fontSize: 16,
    lineHeight: 23,
  },
  infoCard: {
    flexDirection: "row",
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#3DDCFF1F",
    borderRadius: 19,
    backgroundColor: "#3DDCFF08",
  },
  infoIcon: {
    alignItems: "center",
    justifyContent: "center",
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: "#3DDCFF14",
  },
  infoCopy: {
    flex: 1,
    gap: 4,
  },
  infoTitle: {
    color: colors.white,
    fontSize: 15,
  },
  infoText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
})
