import { getApp } from "@react-native-firebase/app"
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
import Constants from "expo-constants"

const defaultEmulatorHost = "127.0.0.1"
const emulatorHost =
  process.env.EXPO_PUBLIC_FIREBASE_EMULATOR_HOST || defaultEmulatorHost
const useEmulators =
  __DEV__ && process.env.EXPO_PUBLIC_USE_FIREBASE_EMULATORS !== "false"
const firestoreDatabaseId = Constants.expoConfig?.extra?.firestoreDatabaseId as
  | string
  | undefined

export const firebaseApp = getApp()

export const firebaseAuth = getAuth(firebaseApp)
export const firebaseFirestore = firestoreDatabaseId
  ? getFirestore(firebaseApp, firestoreDatabaseId)
  : getFirestore(firebaseApp)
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
