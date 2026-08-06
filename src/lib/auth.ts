import i18n from "@/i18n"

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
  return i18n.t("errors.generic")
}

export { firebaseAuth }
