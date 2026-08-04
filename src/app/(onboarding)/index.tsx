import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { SymbolView } from "expo-symbols"
import { useState } from "react"
import { Alert, StyleSheet, View } from "react-native"

import { formatAuthError } from "@/lib/auth"
import { validateFriendCode } from "@/lib/data"
import { AppText } from "@/ui/app-text"
import { AuthShell } from "@/ui/auth-shell"
import { FriendCodeForm } from "@/ui/friend-code-form"
import { icons } from "@/ui/icons"
import { OnboardingHeader } from "@/ui/onboarding-header"
import { colors } from "@/ui/theme"

export default function InviteCode() {
  const router = useRouter()
  const [code, setCode] = useState("")

  const validateCode = useMutation({
    mutationFn: (normalizedCode: string) => validateFriendCode(normalizedCode),
    onSuccess: (_, normalizedCode) => {
      router.push({
        pathname: "/(onboarding)/profile",
        params: { inviteCode: normalizedCode },
      } as never)
    },
    onError: (error) => {
      Alert.alert("Could not validate code", formatAuthError(error))
    },
  })

  return (
    <AuthShell>
      <View style={styles.content}>
        <OnboardingHeader step={1} />

        <View style={styles.heading}>
          <AppText weight="bold" style={styles.title}>
            Join your village.
          </AppText>
          <AppText style={styles.description}>
            kiddo.place is invite-only, so you always know who is part of your
            circle.
          </AppText>
        </View>

        <FriendCodeForm
          code={code}
          horizontalInset={0}
          heading="Enter your invite code"
          description="A friend can share their kiddo.place code with you."
          submitTitle="Continue"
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
              No invite yet?
            </AppText>
            <AppText style={styles.infoText}>
              Ask a parent friend for their code. You can add more friends once
              your profile is ready.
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
