import {
  GoogleAuthProvider,
  signInWithCredential,
} from "@react-native-firebase/auth"
import { Button } from "react-native"
import {
  GoogleOneTapSignIn,
  isNoSavedCredentialFoundResponse,
  isSuccessResponse,
} from "react-native-nitro-google-signin"

import { firebaseAuth } from "@/lib/firebase"

export function GoogleSignInButton({
  onError,
}: {
  onError: (message: string) => void
}) {
  async function signIn() {
    try {
      const webClientId = process.env.EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID
      if (!webClientId) {
        onError(
          "Add EXPO_PUBLIC_FIREBASE_WEB_CLIENT_ID before using Google sign-in.",
        )
        return
      }
      GoogleOneTapSignIn.configure({ webClientId })
      await GoogleOneTapSignIn.checkPlayServices()
      let response = await GoogleOneTapSignIn.signIn()
      if (isNoSavedCredentialFoundResponse(response)) {
        response = await GoogleOneTapSignIn.createAccount()
      }
      if (!isSuccessResponse(response) || !response.data.idToken) {
        onError("Google sign-in was cancelled.")
        return
      }
      const credential = GoogleAuthProvider.credential(response.data.idToken)
      await signInWithCredential(firebaseAuth, credential)
    } catch (error) {
      onError(error instanceof Error ? error.message : "Google sign-in failed.")
    }
  }

  return <Button title="Continue with Google" onPress={signIn} />
}
