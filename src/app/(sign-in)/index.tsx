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
import * as Crypto from "expo-crypto"
import { useRouter } from "expo-router"
import { Alert, Platform, StyleSheet, View } from "react-native"
import {
  GoogleOneTapSignIn,
  isNoSavedCredentialFoundResponse,
  isSuccessResponse,
} from "react-native-nitro-google-signin"

import { formatAuthError, firebaseAuth } from "@/lib/auth"
import { AppButton } from "@/ui/app-button"
import { AppText } from "@/ui/app-text"
import { AppleSignInButton } from "@/ui/apple-sign-in-button"
import { AuthBrand } from "@/ui/auth-brand"
import { AuthLandingHero } from "@/ui/auth-landing-hero"
import { AuthShell } from "@/ui/auth-shell"
import { GoogleSignInButton } from "@/ui/google-sign-in-button"
import { icons } from "@/ui/icons"
import { colors } from "@/ui/theme"

export default function SignIn() {
  const router = useRouter()

  const googleSignIn = useMutation({
    mutationFn: async () => {
      const webClientId = process.env.EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID
      if (!webClientId) {
        throw new Error(
          "Add EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID before using Google sign-in.",
        )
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
        throw new Error("Google sign-in was cancelled.")
      }

      const credential = GoogleAuthProvider.credential(response.data.idToken)
      await signInWithCredential(firebaseAuth, credential)
    },
    onError: (error) => {
      Alert.alert("Could not sign in", formatAuthError(error))
    },
  })

  const appleSignIn = useMutation({
    mutationFn: async () => {
      if (Platform.OS !== "ios" || !(await isAvailableAsync())) {
        throw new Error(
          "Apple sign-in is available on iOS devices and development builds.",
        )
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
        throw new Error("Apple did not return an identity token.")
      }

      const appleCredential = new OAuthProvider("apple.com").credential({
        idToken: credential.identityToken,
        rawNonce,
        fullName: credential.fullName ?? undefined,
      })
      await signInWithCredential(firebaseAuth, appleCredential)
    },
    onError: (error) => {
      Alert.alert("Could not sign in", formatAuthError(error))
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
            <AppText style={styles.dividerText}>or use your phone</AppText>
            <View style={styles.dividerLine} />
          </View>

          <AppButton
            title="Continue with SMS"
            variant="outline"
            icon={icons.phone}
            disabled={providerBusy}
            onPress={() => router.push("/(sign-in)/phone" as never)}
          />
        </View>

        <AppText style={styles.legal}>
          By continuing, you agree to keep kiddo.place kind, helpful, and
          respectful.
        </AppText>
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
