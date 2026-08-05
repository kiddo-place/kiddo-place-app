import { HttpsError } from "firebase-functions/v2/https"
import * as v from "valibot"

import { MAX_CHILDREN, type Profile } from "./profile"

const MAX_CHECK_IN_NOTE_LENGTH = 240

const coordinatesSchema = v.object({
  latitude: v.pipe(
    v.number(),
    v.check(
      (latitude: number) => Number.isFinite(latitude),
      "Latitude must be finite.",
    ),
    v.toMinValue(-90),
    v.toMaxValue(90),
  ),
  longitude: v.pipe(
    v.number(),
    v.check(
      (longitude: number) => Number.isFinite(longitude),
      "Longitude must be finite.",
    ),
    v.toMinValue(-180),
    v.toMaxValue(180),
  ),
})

const newPlaceSchema = v.object({
  kind: v.literal("new"),
  name: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(120)),
  address: v.pipe(v.string(), v.trim(), v.maxLength(240)),
  ...coordinatesSchema.entries,
})

export const checkInSchema = v.object({
  location: v.union([
    v.object({
      kind: v.literal("existing"),
      placeId: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(120)),
    }),
    newPlaceSchema,
  ]),
  children: v.pipe(
    v.array(v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(80))),
    v.maxLength(MAX_CHILDREN),
  ),
  note: v.optional(
    v.pipe(v.string(), v.trim(), v.maxLength(MAX_CHECK_IN_NOTE_LENGTH)),
  ),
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
