import { FieldValue } from "firebase-admin/firestore"
import { HttpsError } from "firebase-functions/v2/https"
import * as v from "valibot"

export const MAX_CHILDREN = 12

export const displayNameSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1),
  v.maxLength(80),
)

export const childrenSchema = v.pipe(
  v.array(v.pipe(v.string(), v.trim(), v.maxLength(80))),
  v.maxLength(MAX_CHILDREN),
  v.filterItems((child) => child !== ""),
)

export const localeSchema = v.picklist(["en", "de"])

export type AppLocale = v.InferOutput<typeof localeSchema>

export type Profile = {
  displayName: string
  children: string[]
  friendCode: string
  inviteCode?: string
  locale: AppLocale
}

export function profileFromSnapshot(
  snapshot: FirebaseFirestore.DocumentSnapshot,
): Profile {
  const data = snapshot.data()
  if (!data) {
    throw new HttpsError("failed-precondition", "Your profile is missing.")
  }

  return {
    displayName: String(data.displayName ?? ""),
    children: storedChildren(data.children),
    friendCode: String(data.friendCode ?? ""),
    inviteCode:
      typeof data.inviteCode === "string" ? data.inviteCode : undefined,
    locale: data.locale === "de" ? "de" : "en",
  }
}

export function friendSnapshot(
  uid: string,
  profile: Profile,
  addedAt = FieldValue.serverTimestamp(),
) {
  return {
    uid,
    displayName: profile.displayName,
    children: profile.children,
    addedAt,
  }
}

function storedChildren(value: unknown): string[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((child) => {
    if (typeof child === "string") return [child]
    if (
      child &&
      typeof child === "object" &&
      "name" in child &&
      typeof child.name === "string"
    ) {
      return [child.name]
    }
    return []
  })
}
