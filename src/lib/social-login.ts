import * as AppleAuth from "expo-apple-authentication"
import Constants from "expo-constants"
import * as Crypto from "expo-crypto"
import { Platform } from "react-native"
import * as GoogleAuth from "react-native-nitro-google-signin"

export async function loginWithGoogle() {
  const webClientId = Constants.expoConfig?.extra?.googleWebClientId as
    | string
    | undefined
  if (!webClientId) {
    throw new Error("You found a bug! Google Login is misconfigured.")
  }

  const nonce = await generateNonce()
  GoogleAuth.GoogleOneTapSignIn.configure({ webClientId, nonce })
  await GoogleAuth.GoogleOneTapSignIn.checkPlayServices()
  let response = await GoogleAuth.GoogleOneTapSignIn.signIn()

  if (GoogleAuth.isNoSavedCredentialFoundResponse(response)) {
    response = await GoogleAuth.GoogleOneTapSignIn.createAccount()
  }

  if (GoogleAuth.isNoSavedCredentialFoundResponse(response)) {
    response = await GoogleAuth.GoogleOneTapSignIn.presentExplicitSignIn()
  }

  if (!GoogleAuth.isSuccessResponse(response) || !response.data.idToken) {
    return { error: "cancelled", data: null } as const
  }

  return {
    error: null,
    data: {
      idToken: response.data.idToken,
      nonce,
      displayName: response.data.user.name,
    },
  } as const
}

export async function loginWithApple() {
  if (Platform.OS !== "ios" || !(await AppleAuth.isAvailableAsync())) {
    return { error: "unavailable", data: null } as const
  }

  const nonce = await generateNonce()

  const credential = await AppleAuth.signInAsync({
    requestedScopes: [
      AppleAuth.AppleAuthenticationScope.FULL_NAME,
      AppleAuth.AppleAuthenticationScope.EMAIL,
    ],
    nonce,
  })

  if (!credential.identityToken) {
    return { error: "no_token", data: null } as const
  }

  const displayName = [
    credential.fullName?.givenName,
    credential.fullName?.familyName,
  ]
    .filter((name): name is string => Boolean(name))
    .join(" ")

  return {
    error: null,
    data: {
      idToken: credential.identityToken,
      nonce,
      displayName,
    },
  } as const
}

async function generateNonce() {
  const rawNonce = Crypto.randomUUID()
  const nonce = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    rawNonce,
  )
  return nonce
}
