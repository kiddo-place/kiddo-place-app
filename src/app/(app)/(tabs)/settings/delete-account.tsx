import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Alert, ScrollView, StyleSheet, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { useSession } from "@/data/session"
import { deleteUser } from "@/data/user"
import { clearCredentials, formatAuthError } from "@/lib/auth"
import { AppButton } from "@/ui/app-button"
import { AppKeyboardAvoidingView } from "@/ui/app-keyboard-avoiding-view"
import { AppText } from "@/ui/app-text"
import { AppTextInput } from "@/ui/app-text-input"
import { colors } from "@/ui/theme"

export default function DeleteAccount() {
  const { t } = useTranslation()
  const router = useRouter()
  const headerHeight = useHeaderHeight()
  const insets = useSafeAreaInsets()
  const queryClient = useQueryClient()

  const sessionQuery = useSession()
  const [confirmation, setConfirmation] = useState("")

  const handleDeleteAccount = useMutation({
    mutationFn: async (confirmationInput: string) => {
      if (!isValidConfirmation(confirmationInput)) {
        throw new Error("Wrong confirmation code")
      }

      await deleteUser()
    },
    onSuccess: async () => {
      await clearCredentials()
      await sessionQuery.refetch()
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "session",
      })
      router.navigate("/(sign-in)")
    },
    onError: (error) => {
      Alert.alert(t("errors.account_delete_failed"), formatAuthError(error))
    },
  })

  const canDelete =
    !handleDeleteAccount.isPending && isValidConfirmation(confirmation)

  return (
    <AppKeyboardAvoidingView style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerHeight + 16, paddingBottom: insets.bottom + 32 },
        ]}
      >
        <View style={styles.heading}>
          <AppText weight="bold" style={styles.title}>
            {t("settings.delete_account_title")}
          </AppText>
          <AppText style={styles.description}>
            {t("settings.delete_account_description")}
          </AppText>
        </View>

        <View style={styles.warning}>
          <AppText weight="semibold" style={styles.warningTitle}>
            {t("settings.delete_account_warning_title")}
          </AppText>
          <AppText style={styles.warningText}>
            {t("settings.delete_account_warning_description")}
          </AppText>
        </View>

        <View style={styles.form}>
          <AppText weight="semibold" style={styles.label}>
            {t("settings.delete_account_confirmation_label")}
          </AppText>
          <AppTextInput
            value={confirmation}
            onChangeText={setConfirmation}
            placeholder={t("settings.delete_account_confirmation_hint")}
            accessibilityLabel={t("settings.delete_account_confirmation_label")}
            placeholderTextColor={colors.muted}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={8}
          />
        </View>

        <View style={styles.actions}>
          <AppButton
            title={t("settings.delete_account_back_action")}
            variant="secondary"
            onPress={() => router.back()}
            style={styles.action}
          />
          <AppButton
            title={t("settings.delete_account_confirm_action")}
            variant="danger"
            loading={handleDeleteAccount.isPending}
            disabled={!canDelete}
            onPress={() => handleDeleteAccount.mutate(confirmation)}
            style={styles.action}
          />
        </View>
      </ScrollView>
    </AppKeyboardAvoidingView>
  )
}

function isValidConfirmation(code: string) {
  return ["DELETE", "LÖSCHEN"].includes(code.trim().toUpperCase())
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    gap: 24,
    paddingHorizontal: 16,
  },
  heading: {
    gap: 8,
  },
  title: {
    color: colors.white,
    fontSize: 28,
  },
  description: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
  },
  warning: {
    gap: 6,
    padding: 16,
    borderWidth: 1,
    borderColor: "#FF7A8A45",
    borderRadius: 16,
    backgroundColor: "#FF7A8A12",
  },
  warningTitle: {
    color: "#FF9AA6",
    fontSize: 16,
  },
  warningText: {
    color: colors.soft,
    fontSize: 15,
    lineHeight: 22,
  },
  form: {
    gap: 8,
  },
  label: {
    color: colors.white,
    fontSize: 15,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  action: {
    flex: 1,
  },
})
