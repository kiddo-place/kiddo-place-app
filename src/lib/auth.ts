import type { ConfirmationResult } from "@react-native-firebase/auth"

import { firebaseAuth } from "./firebase"

let phoneConfirmation: ConfirmationResult | null = null

export function setPhoneConfirmation(confirmation: ConfirmationResult) {
  phoneConfirmation = confirmation
}

export function getPhoneConfirmation() {
  return phoneConfirmation
}

export function clearPhoneConfirmation() {
  phoneConfirmation = null
}

export function formatAuthError(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message
  }
  return "Something went wrong. Please try again."
}

export { firebaseAuth }
