import { useMutation } from "@tanstack/react-query"
import { useRouter } from "expo-router"
import { useTranslation } from "react-i18next"
import { Alert, Platform, StyleSheet, View } from "react-native"

import { exchangeIdentityToken } from "@/data/login"
import { useSession } from "@/data/session"
import { formatAuthError } from "@/lib/auth"
import { loginWithApple, loginWithGoogle } from "@/lib/social-login"
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { AppleSignInButton } from "@/ui/auth/apple-sign-in-button"
import { AuthBrand } from "@/ui/auth/auth-brand"
import { AuthLandingHero } from "@/ui/auth/auth-landing-hero"
import { AuthShell } from "@/ui/auth/auth-shell"
import { GoogleSignInButton } from "@/ui/auth/google-sign-in-button"
import { icons } from "@/ui/icons"
import { colors } from "@/ui/theme"

export default function SignIn() {
  const { t } = useTranslation()
  const router = useRouter()
  const sessionQuery = useSession()

  const googleSignIn = useMutation({
    mutationFn: async () => {
      const res = await loginWithGoogle()
      if (res.error === "cancelled") {
        throw new Error(t("auth.google_sign_in_cancelled"))
      }

      await exchangeIdentityToken(
        res.data.idToken,
        res.data.nonce,
        res.data.displayName,
      )
    },
    onSuccess: async () => {
      await sessionQuery.refetch()
      router.navigate("/")
    },
    onError: (error) => {
      Alert.alert(t("errors.sign_in_failed"), formatAuthError(error))
    },
  })

  const appleSignIn = useMutation({
    mutationFn: async () => {
      const res = await loginWithApple()
      if (res.error === "unavailable") {
        throw new Error(t("auth.apple_sign_in_unavailable"))
      }

      if (res.error === "no_token") {
        throw new Error(t("auth.apple_token_missing"))
      }

      await exchangeIdentityToken(
        res.data.idToken,
        res.data.nonce,
        res.data.displayName,
      )
    },
    onSuccess: async () => {
      await sessionQuery.refetch()
      router.navigate("/")
    },
    onError: (error) => {
      Alert.alert(t("errors.sign_in_failed"), formatAuthError(error))
    },
  })

  const providerBusy = googleSignIn.isPending || appleSignIn.isPending

  return (
    <AuthShell>
      <View style={styles.content}>
        <AuthBrand />
        <AuthLandingHero />

        <View style={styles.actions}>
          {Platform.OS === "ios" && (
            <AppleSignInButton
              loading={appleSignIn.isPending}
              disabled={googleSignIn.isPending}
              onPress={() => appleSignIn.mutate()}
            />
          )}
          <GoogleSignInButton
            loading={googleSignIn.isPending}
            disabled={appleSignIn.isPending}
            onPress={() => googleSignIn.mutate()}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <AppText style={styles.dividerText}>
              {t("auth.phone_sign_in_alternative")}
            </AppText>
            <View style={styles.dividerLine} />
          </View>

          <AppButton
            title={t("auth.phone_sign_in")}
            variant="outline"
            icon={icons.phone}
            disabled={providerBusy}
            onPress={() => router.navigate("/(sign-in)/phone")}
          />
        </View>

        <AppText style={styles.legal}>{t("auth.legal_notice")}</AppText>
      </View>
    </AuthShell>
  )
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: "center",
    gap: 26,
  },
  actions: {
    gap: 11,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#FFFFFF18",
  },
  dividerText: {
    color: colors.muted,
    fontSize: 13,
  },
  legal: {
    alignSelf: "center",
    maxWidth: 310,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
})
