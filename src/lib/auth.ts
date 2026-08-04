import { firebaseAuth } from "./firebase"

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
