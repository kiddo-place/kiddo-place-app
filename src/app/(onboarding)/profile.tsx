import { useMutation } from "@tanstack/react-query"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, StyleSheet, View } from "react-native"

import { clearPendingDisplayName, getPendingDisplayName } from "@/data/login"
import { createProfile } from "@/data/profile"
import { useSession } from "@/data/session"
import { formatAuthError } from "@/lib/auth"
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { AuthShell } from "@/ui/auth/auth-shell"
import { icons } from "@/ui/icons"
import { OnboardingHeader } from "@/ui/onboarding/onboarding-header"
import { ProfileForm } from "@/ui/profile/profile-form"
import { colors } from "@/ui/theme"

export default function ProfileOnboarding() {
  const { t } = useTranslation()
  const router = useRouter()
  const sessionQuery = useSession()
  const { inviteCode } = useLocalSearchParams<{ inviteCode: string }>()
  const [displayName, setDisplayName] = useState(
    () => getPendingDisplayName() ?? "",
  )
  const [childNames, setChildNames] = useState([""])

  const normalizedInviteCode = Array.isArray(inviteCode)
    ? inviteCode[0]
    : inviteCode

  const finishOnboarding = useMutation({
    mutationFn: () =>
      createProfile({
        inviteCode: normalizedInviteCode ?? "",
        displayName: displayName.trim(),
        children: childNames.map((child) => child.trim()).filter(Boolean),
      }),
    onSuccess: async () => {
      await sessionQuery.refetch()
      clearPendingDisplayName()
      router.navigate("/(app)/(tabs)/feed")
    },
    onError: (error) => {
      Alert.alert(t("errors.profile_create_failed"), formatAuthError(error))
    },
  })

  function handleChangeChild(index: number, name: string) {
    setChildNames((current) =>
      current.map((child, childIndex) => (childIndex === index ? name : child)),
    )
  }

  function handleAddChild() {
    if (childNames.length < 12) {
      setChildNames((current) => [...current, ""])
    }
  }

  function handleRemoveChild(index: number) {
    setChildNames((current) =>
      current.filter((_, childIndex) => childIndex !== index),
    )
  }

  const canFinish = Boolean(displayName.trim()) && !finishOnboarding.isPending

  return (
    <AuthShell>
      <View style={styles.content}>
        <OnboardingHeader step={3} />

        <View style={styles.heading}>
          <AppText weight="bold" style={styles.title}>
            {t("onboarding.profile_title")}
          </AppText>
          <AppText style={styles.description}>
            {t("onboarding.profile_description")}
          </AppText>
        </View>

        <ProfileForm
          displayName={displayName}
          childNames={childNames}
          horizontalInset={0}
          autoFocusNewChild
          onChangeDisplayName={setDisplayName}
          onChangeChild={handleChangeChild}
          onAddChild={handleAddChild}
          onRemoveChild={handleRemoveChild}
        />

        <AppButton
          title={t("onboarding.finish_action")}
          icon={icons.accept}
          loading={finishOnboarding.isPending}
          disabled={!canFinish}
          onPress={() => finishOnboarding.mutate()}
        />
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
})
