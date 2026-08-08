import {
  GoogleAuthProvider,
  OAuthProvider,
  signInWithCredential,
} from "@react-native-firebase/auth"
import { useMutation } from "@tanstack/react-query"
import {
  AppleAuthenticationScope,
  isAvailableAsync,
  signInAsync,
} from "expo-apple-authentication"
import Constants from "expo-constants"
import * as Crypto from "expo-crypto"
import { useRouter } from "expo-router"
import { useTranslation } from "react-i18next"
import { Alert, Platform, StyleSheet, View } from "react-native"
import {
  GoogleOneTapSignIn,
  isNoSavedCredentialFoundResponse,
  isSuccessResponse,
} from "react-native-nitro-google-signin"

import { formatAuthError, firebaseAuth } from "@/lib/auth"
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

  const googleSignIn = useMutation({
    mutationFn: async () => {
      const webClientId = Constants.expoConfig?.extra
        ?.firebaseGoogleWebClientId as string | undefined
      if (!webClientId) {
        throw new Error("You found a bug! Google Login is misconfigured.")
      }

      GoogleOneTapSignIn.configure({ webClientId })
      await GoogleOneTapSignIn.checkPlayServices()
      let response = await GoogleOneTapSignIn.signIn()
      if (isNoSavedCredentialFoundResponse(response)) {
        response = await GoogleOneTapSignIn.createAccount()
      }
      if (isNoSavedCredentialFoundResponse(response)) {
        response = await GoogleOneTapSignIn.presentExplicitSignIn()
      }
      if (!isSuccessResponse(response) || !response.data.idToken) {
        throw new Error(t("auth.google_sign_in_cancelled"))
      }

      const credential = GoogleAuthProvider.credential(response.data.idToken)
      await signInWithCredential(firebaseAuth, credential)
    },
    onError: (error) => {
      Alert.alert(t("errors.sign_in_failed"), formatAuthError(error))
    },
  })

  const appleSignIn = useMutation({
    mutationFn: async () => {
      if (Platform.OS !== "ios" || !(await isAvailableAsync())) {
        throw new Error(t("auth.apple_sign_in_unavailable"))
      }

      const rawNonce = Crypto.randomUUID()
      const nonce = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        rawNonce,
      )
      const credential = await signInAsync({
        requestedScopes: [
          AppleAuthenticationScope.FULL_NAME,
          AppleAuthenticationScope.EMAIL,
        ],
        nonce,
      })
      if (!credential.identityToken) {
        throw new Error(t("auth.apple_token_missing"))
      }

      const appleCredential = new OAuthProvider("apple.com").credential({
        idToken: credential.identityToken,
        rawNonce,
        fullName: credential.fullName ?? undefined,
      })
      await signInWithCredential(firebaseAuth, appleCredential)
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
            onPress={() => router.push("/(sign-in)/phone" as never)}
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
