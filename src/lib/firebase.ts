import { getApp } from "@react-native-firebase/app"
import {
  initializeAppCheck,
  ReactNativeFirebaseAppCheckProvider,
} from "@react-native-firebase/app-check"
import { connectAuthEmulator, getAuth } from "@react-native-firebase/auth"
import {
  connectFirestoreEmulator,
  getFirestore,
} from "@react-native-firebase/firestore"
import {
  connectFunctionsEmulator,
  getFunctions,
  httpsCallable,
} from "@react-native-firebase/functions"
import { Platform } from "react-native"

const defaultEmulatorHost = Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1"
const emulatorHost =
  process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST || defaultEmulatorHost
const useEmulators =
  __DEV__ && process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATORS !== "false"

export const firebaseApp = getApp()

if (Platform.OS !== "web") {
  const appCheckProvider = new ReactNativeFirebaseAppCheckProvider()
  appCheckProvider.configure({
    android: {
      provider: __DEV__ ? "debug" : "playIntegrity",
      debugToken: process.env.EXPO_PUBLIC_FIREBASE_APP_CHECK_DEBUG_TOKEN,
    },
    apple: {
      provider: __DEV__ ? "debug" : "appAttestWithDeviceCheckFallback",
      debugToken: process.env.EXPO_PUBLIC_FIREBASE_APP_CHECK_DEBUG_TOKEN,
    },
  })
  initializeAppCheck(firebaseApp, {
    provider: appCheckProvider,
    isTokenAutoRefreshEnabled: true,
  })
}

export const firebaseAuth = getAuth(firebaseApp)
export const firebaseFirestore = getFirestore(firebaseApp)
export const firebaseFunctions = getFunctions(firebaseApp, "europe-west3")

if (useEmulators) {
  connectAuthEmulator(firebaseAuth, `http://${emulatorHost}:9099`, {
    disableWarnings: true,
  })
  connectFirestoreEmulator(firebaseFirestore, emulatorHost, 8080)
  connectFunctionsEmulator(firebaseFunctions, emulatorHost, 5001)
}

export async function callFunction<TInput, TOutput>(
  name: string,
  data: TInput,
) {
  const callable = httpsCallable<TInput, TOutput>(firebaseFunctions, name)
  const result = await callable(data)
  return result.data
}
