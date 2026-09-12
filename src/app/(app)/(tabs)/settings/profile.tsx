import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, ScrollView, StyleSheet } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { updateProfile } from "@/data/profile"
import { useSession } from "@/data/session"
import { formatAuthError } from "@/lib/auth"
import { AppButton } from "@/ui/app-button"
import { AppKeyboardAvoidingView } from "@/ui/app-keyboard-avoiding-view"
import { ProfileForm } from "@/ui/profile/profile-form"
import { colors } from "@/ui/theme"

export default function Profile() {
  const { t } = useTranslation()
  const router = useRouter()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()

  const sessionQuery = useSession()
  const user = sessionQuery.data?.user

  const [displayName, setDisplayName] = useState(
    user?.profile?.displayName ?? "",
  )
  const [children, setChildren] = useState(user?.profile?.kids ?? [])

  const handleSubmit = useMutation({
    mutationFn: ({
      displayName,
      children,
    }: {
      displayName: string
      children: string[]
    }) => {
      if (!user?.profile?.id) throw new Error("Profile is not available.")
      return updateProfile(user.profile.id, {
        displayName: displayName.trim(),
        kids: children.map((child) => child.trim()).filter(Boolean),
      })
    },
    onSuccess: async () => {
      await sessionQuery.refetch()
      router.back()
    },
    onError: (error) => {
      Alert.alert(t("errors.profile_update_failed"), formatAuthError(error))
    },
  })

  function handleChangeChild(index: number, name: string) {
    setChildren((current) =>
      current.map((child, childIndex) => (childIndex === index ? name : child)),
    )
  }

  function handleRemoveChild(index: number) {
    setChildren((current) =>
      current.filter((_, childIndex) => childIndex !== index),
    )
  }

  function handleAddChild() {
    if (children.length < 12) {
      setChildren((current) => [...current, ""])
    }
  }

  const canSave = Boolean(displayName.trim()) && !handleSubmit.isPending

  return (
    <AppKeyboardAvoidingView style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + 16, paddingBottom: insets.bottom + 32 },
        ]}
      >
        <ProfileForm
          displayName={displayName}
          childNames={children}
          autoFocusNewChild
          onChangeDisplayName={setDisplayName}
          onChangeChild={handleChangeChild}
          onAddChild={handleAddChild}
          onRemoveChild={handleRemoveChild}
        />

        <AppButton
          title={t("profile.save_action")}
          loading={handleSubmit.isPending}
          disabled={!canSave}
          onPress={() => handleSubmit.mutate({ displayName, children })}
          style={styles.saveButton}
        />
      </ScrollView>
    </AppKeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: 16,
  },
  saveButton: {
    marginHorizontal: 16,
  },
})
