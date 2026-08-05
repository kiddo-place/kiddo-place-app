import { HttpsError } from "firebase-functions/v2/https"
import * as v from "valibot"

import type { Profile } from "./profile"

export const checkInSchema = v.object({
  location: v.object({
    id: v.pipe(v.string(), v.minLength(1), v.maxLength(120)),
    name: v.pipe(v.string(), v.minLength(1), v.maxLength(120)),
    address: v.pipe(v.string(), v.maxLength(240)),
    latitude: v.number(),
    longitude: v.number(),
  }),
  children: v.array(v.string()),
  note: v.optional(v.string()),
})

export function selectedChildren(value: string[], profile: Profile) {
  const selected = profile.children.filter((child) => value.includes(child))
  if (selected.length !== value.length) {
    throw new HttpsError(
      "invalid-argument",
      "Choose children from your profile.",
    )
  }
  return selected
}

export function recipientIdsFromCheckIn(
  checkIn: FirebaseFirestore.DocumentData,
  fallback: string[],
) {
  const recipientIds = checkIn.recipientIds
  if (!Array.isArray(recipientIds)) return fallback

  const validRecipientIds = recipientIds.filter(
    (recipientId): recipientId is string =>
      typeof recipientId === "string" && recipientId.length > 0,
  )
  return validRecipientIds.length ? validRecipientIds : fallback
}

export function feedItemFromCheckIn(
  checkInId: string,
  checkIn: FirebaseFirestore.DocumentData,
) {
  const { recipientIds: _recipientIds, ...feedItem } = checkIn
  return { ...feedItem, checkInId }
}
