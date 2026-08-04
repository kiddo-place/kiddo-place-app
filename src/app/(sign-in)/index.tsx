import {
  AppleAuthProvider,
  signInWithCredential,
  updateProfile,
} from "@react-native-firebase/auth"
import {
  AppleAuthenticationScope,
  isAvailableAsync,
  signInAsync,
} from "expo-apple-authentication"
import { randomUUID } from "expo-crypto"
import { useRouter } from "expo-router"
import { useState } from "react"
import { Button, Platform, Text, View } from "react-native"

import { GoogleSignInButton } from "@/components/google-sign-in-button"
import { Screen, Title, styles } from "@/components/screen"
import { formatAuthError, firebaseAuth } from "@/lib/auth"

export default function SignIn() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  async function signInWithApple() {
    setError("")
    setBusy(true)
    try {
      if (Platform.OS !== "ios" || !(await isAvailableAsync())) {
        throw new Error(
          "Apple sign-in is available on iOS devices and development builds.",
        )
      }
      const nonce = randomUUID()
      const credential = await signInAsync({
        requestedScopes: [AppleAuthenticationScope.FULL_NAME],
        nonce,
      })
      if (!credential.identityToken)
        throw new Error("Apple did not return an identity token.")
      const appleCredential = AppleAuthProvider.credential(
        credential.identityToken,
        nonce,
      )
      await signInWithCredential(firebaseAuth, appleCredential)
      const fullName = credential.fullName
      const displayName = [fullName?.givenName, fullName?.familyName]
        .filter(Boolean)
        .join(" ")
      if (displayName && firebaseAuth.currentUser) {
        await updateProfile(firebaseAuth.currentUser, { displayName })
      }
    } catch (signInError) {
      setError(formatAuthError(signInError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: "center", gap: 14 }}>
        <Title>kiddo.place</Title>
        <Text>Find your parent friends at the places your kids love.</Text>
        <GoogleSignInButton onError={setError} />
        <Button
          title="Continue with Apple"
          onPress={signInWithApple}
          disabled={busy}
        />
        <Button
          title="Continue with phone"
          onPress={() => router.push("/(sign-in)/phone" as never)}
          disabled={busy}
        />
        {!!error && <Text style={styles.error}>{error}</Text>}
      </View>
    </Screen>
  )
}
